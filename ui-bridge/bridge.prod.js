// Production bridge entry, bundled with esbuild into each static
// resource folder as bridge.bundle.js (`npm run build:bridge`).
// It exposes the real @forge/bridge invoke() to the bridge.js shim.
import { invoke } from '@forge/bridge';

window.__forgeBridgeInvoke = (name, payload) => invoke(name, payload);
