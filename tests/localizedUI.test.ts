import fs from 'node:fs';
import path from 'node:path';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';
import english from '../public/_locales/en/messages.json';
import { SettingsView } from '../src/components/SettingsView';
import { SnapshotsView } from '../src/components/SnapshotsView';
import { formatRelativeDate } from '../src/lib/runtime';
import * as storage from '../src/lib/storage';
import { DEFAULT_SETTINGS } from '../src/lib/storage';

it('isolates the snapshot date from Latin source names in RTL text', () => {
  const createdAt = new Date(2026, 11, 15, 15, 38).getTime();
  const template = document.createElement('template');
  template.innerHTML = renderToStaticMarkup(
    createElement(SnapshotsView, {
      snapshots: [{ id: '1', name: 'Archive', source: 'takeout-zip', createdAt, channels: [] }],
      onLoadInMigrate: () => {},
      onRefreshState: async () => {},
    }),
  );
  const segments = template.content.querySelectorAll('article p > bdi');
  expect(Array.from(segments, (segment) => segment.textContent)).toEqual([
    '0 channels',
    'Google Takeout',
    formatRelativeDate(createdAt),
  ]);
});

it('offers a labeled browser default and all native language names in Settings', () => {
  const template = document.createElement('template');
  template.innerHTML = renderToStaticMarkup(
    createElement(SettingsView, {
      settings: DEFAULT_SETTINGS,
      onRefreshState: async () => {},
    }),
  );
  const select = template.content.querySelector<HTMLSelectElement>('#sc-language')!;
  expect(select.labels?.[0]?.textContent).toBe('Language');
  expect(select.value).toBe('auto');
  expect(select.options.length).toBe(20);
  expect(select.options[0]?.text).toBe(english.languageAuto.message);
  expect(select.querySelector('option[lang="es"]')?.textContent).toBe('Español');
  expect(select.querySelector('option[lang="ar"]')?.textContent).toBe('العربية');
});

function inspectSource(check: (node: ts.Node, source: ts.SourceFile) => void) {
  for (const root of ['src', 'entrypoints']) {
    for (const file of fs.readdirSync(root, { recursive: true, encoding: 'utf8' })) {
      if (!/\.tsx?$/.test(file)) continue;
      const filename = path.join(root, file);
      const source = ts.createSourceFile(
        filename,
        fs.readFileSync(filename, 'utf8'),
        ts.ScriptTarget.Latest,
      );
      function visit(node: ts.Node) {
        check(node, source);
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
}

it('keeps visible JSX text and accessibility labels in the catalogs', () => {
  const literals: string[] = [];
  const labels = new Set([
    'alt',
    'aria-label',
    'title',
    'placeholder',
    'description',
    'confirmLabel',
    'cancelLabel',
  ]);
  inspectSource((node, source) => {
    if (ts.isJsxText(node) && /\p{L}/u.test(node.text)) {
      literals.push(`${source.fileName}: ${node.text.trim()}`);
    }
    if (
      ts.isJsxAttribute(node) &&
      labels.has(node.name.getText(source)) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      node.initializer.text.trim()
    ) {
      literals.push(`${source.fileName}: ${node.getText(source)}`);
    }
  });
  expect(literals).toEqual([]);
});

it('passes the expected number of substitutions to literal message keys', () => {
  inspectSource((node, source) => {
    if (
      !ts.isCallExpression(node) ||
      !ts.isIdentifier(node.expression) ||
      node.expression.text !== 't'
    )
      return;
    const [first, ...args] = node.arguments;
    if (!first || !ts.isStringLiteral(first)) return;
    const entry = english[first.text as keyof typeof english];
    const required = 'placeholders' in entry ? Object.keys(entry.placeholders).length : 0;
    expect(args.length, `${source.fileName} ${first.text}`).toBe(required);
  });
});

it('marks the visible language name even if the page fell back to English', () => {
  const template = document.createElement('template');
  template.innerHTML = renderToStaticMarkup(
    createElement(SettingsView, {
      settings: { ...DEFAULT_SETTINGS, language: 'ar' },
      onRefreshState: async () => {},
    }),
  );
  const label = template.content.querySelector('#sc-language')?.previousElementSibling;
  expect(label?.querySelector('[lang="ar"][dir="auto"]')?.textContent).toBe('العربية');
});

it('keeps a partially typed delay until blur even as normalized settings arrive', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const update = vi.spyOn(storage, 'updateSettings').mockResolvedValue();
  const container = document.createElement('div');
  const root = createRoot(container);
  const render = (customMinDelayMs: number) =>
    act(() => {
      root.render(
        createElement(SettingsView, {
          settings: { ...DEFAULT_SETTINGS, customMinDelayMs },
          onRefreshState: async () => {},
        }),
      );
    });
  try {
    await render(1800);
    const input = container.querySelector<HTMLInputElement>('#sc-min-delay')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    await act(() => {
      setValue.call(input, '1');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(update).toHaveBeenCalledWith({ customMinDelayMs: 1 });
    await render(250);
    expect(input.value).toBe('1');
    await act(() => {
      input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
    expect(input.value).toBe('250');
  } finally {
    await act(() => root.unmount());
    update.mockRestore();
    vi.unstubAllGlobals();
  }
});
