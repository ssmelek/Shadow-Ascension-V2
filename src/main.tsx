import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installOfflineArchive, registerAppServiceWorker, exposeGlobalArchiveApi } from './services/offlineArchive';
import { installWidgetSync } from './utils/widgetBridge';

// The Offline Archive must be installed and boot-restored BEFORE the first
// HunterStorage read happens inside App's useState initializers, otherwise
// mirrored data would not be visible on the very first render.
const container = document.getElementById('root')!;

const render = () => {
  createRoot(container).render(<App />);
  exposeGlobalArchiveApi();
  registerAppServiceWorker();
  installWidgetSync();
};

installOfflineArchive()
  .then(render)
  .catch(render);
