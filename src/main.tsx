import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AudioEngine } from './audio/AudioEngine';
import './index.css';
import { RadioProvider } from './state/RadioContext';
import { createAppStore } from './state/store';
import { browserStore } from './storage/persistence';

const store = createAppStore(browserStore());
const audio = new AudioEngine();
audio.setVolume(store.getState().volume);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RadioProvider store={store} audio={audio}>
      <App />
    </RadioProvider>
  </StrictMode>,
);
