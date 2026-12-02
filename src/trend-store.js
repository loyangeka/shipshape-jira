'use strict';

// Trend storage: per-version snapshot history plus a registry of the
// versions ShipShape has seen (the daily scheduled trigger snapshots
// exactly those). Backed by the same async KV interface as the config
// store — Forge storage in production, an in-memory map in tests.

const { createMemoryStore } = require('./config-store');

const REGISTRY_KEY = 'shipshape-trend-registry-v1';
const historyKey = (versionName) => 'shipshape-trend-v1:' + versionName;

function createTrendStore(store) {
  const backend = store || createMemoryStore();

  async function loadHistory(versionName) {
    const h = await backend.get(historyKey(versionName));
    return Array.isArray(h) ? h : [];
  }

  async function saveHistory(versionName, history) {
    await backend.set(historyKey(versionName), history);
  }

  async function loadRegistry() {
    const r = await backend.get(REGISTRY_KEY);
    return Array.isArray(r) ? r : [];
  }

  async function registerVersion(versionName) {
    const reg = await loadRegistry();
    if (!reg.includes(versionName)) {
      reg.push(versionName);
      await backend.set(REGISTRY_KEY, reg.slice(-50));
    }
    return reg;
  }

  return { loadHistory, saveHistory, loadRegistry, registerVersion };
}

module.exports = { createTrendStore, REGISTRY_KEY };
