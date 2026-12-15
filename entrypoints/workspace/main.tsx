import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from '../../src/components/AppShell';
import { localizeDocument } from '../../src/lib/i18n';
import '../../src/styles/app.css';

localizeDocument('workspaceTitle');
const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <AppShell layout="workspace" />
    </StrictMode>,
  );
}
