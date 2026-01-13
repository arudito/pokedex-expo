class Cache {
  private cache: Map<any, any>;
  private timestamps: Map<any, number>;
  private TTL: number;

  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
    this.TTL = 30 * 60 * 1000; // 30 minutes
  }

  set(key: any, value: any) {
    this.cache.set(key, value);
    this.timestamps.set(key, Date.now());
  }

  get(key: any) {
    if (!this.cache.has(key)) return null;

    const timestamp = this.timestamps.get(key);
    if (timestamp === undefined || Date.now() - timestamp > this.TTL) {
      this.cache.delete(key);
      this.timestamps.delete(key);
      return null;
    }

    return this.cache.get(key);
  }

  has(key: any) {
    return this.get(key) !== null;
  }

  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }
}

export const cache = new Cache();
