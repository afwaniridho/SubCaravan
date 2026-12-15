import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';
import english from '../public/_locales/en/messages.json';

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
