import { AppShell } from '../../src/components/AppShell';
import { mountPage } from '../../src/components/mountPage';

mountPage('workspaceTitle', (settings) => <AppShell layout="workspace" settings={settings} />);
