import { messageOf } from "../errors.js";

/**
 * One TTL cache with in-flight de-duplication. A failed refresh falls back to
 * the last good value and reports the error, so a transient GitHub failure does
 * not blank the panel.
 *
 * @param ttl - how long a value stays fresh, in milliseconds.
 * @returns a reader taking a loader and a force flag.
 */
export function createCache(ttl) {
  let at = 0;
  let value;
  let pending;

  return async function read(loader, force = false) {
    if (!force && at !== 0 && Date.now() - at < ttl) {
      return { value, at, cached: true };
    }
    if (pending !== undefined) return pending;

    pending = (async () => {
      try {
        const next = await loader();
        value = next;
        at = Date.now();
        return { value, at, cached: false };
      } catch (error) {
        if (at !== 0) {
          return { value, at, cached: true, error: messageOf(error) };
        }
        throw error;
      } finally {
        pending = undefined;
      }
    })();

    return pending;
  };
}
