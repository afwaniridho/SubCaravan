import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WelcomePage } from '../../src/components/WelcomePage';
import { localizeDocument } from '../../src/lib/i18n';
import '../../src/styles/app.css';

localizeDocument('welcomeTitle');
const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <WelcomePage />
    </StrictMode>,
  );
}
