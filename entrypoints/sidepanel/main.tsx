import { AppShell } from '../../src/components/AppShell';
import { mountPage } from '../../src/components/mountPage';

mountPage('appShortName', (settings) => <AppShell layout="sidepanel" settings={settings} />);
