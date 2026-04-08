const cache = new Map();

export const discoveryCache = {
  get(key) {
    const cached = cache.get(key);
    if (!cached) return null;
    if (cached.expiresAt < Date.now()) {
      cache.delete(key);
      return null;
    }
    return cached.value;
  },
  set(key, value, ttlMs = 5 * 60 * 1000) {
    cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  },
};
