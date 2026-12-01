'use strict';

// App configuration storage. In the Forge runtime this is backed by
// @forge/api storage (scope storage:app). Locally and in tests an
// in-memory map with the same async interface is used, so resolvers
// never care which backend they run on.

const CONFIG_KEY = 'shipshape-config-v1';

function createMemoryStore() {
  const map = new Map();
  return {
    async get(key) { return map.get(key); },
    async set(key, value) { map.set(key, value); },
  };
}

function createForgeStore() {
  // Required lazily: @forge/api only exists inside the Forge runtime.
  const { storage } = require('@forge/api');
  return {
    async get(key) { return storage.get(key); },
    async set(key, value) { await storage.set(key, value); },
  };
}

function createConfigStore(store) {
  const backend = store || createMemoryStore();
  return {
    async loadConfig() {
      const saved = await backend.get(CONFIG_KEY);
      return saved && typeof saved === 'object' ? saved : {};
    },
    async saveConfig(config) {
      await backend.set(CONFIG_KEY, config);
      return config;
    },
  };
}

module.exports = { CONFIG_KEY, createMemoryStore, createForgeStore, createConfigStore };
