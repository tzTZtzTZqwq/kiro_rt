// Persistent values: localStorage when available, memory otherwise (e.g. private mode).
/** @template T @param {string} key @param {T} initial @returns {import("../types").Store<T>} */
export const store = (key, initial) => {
  /** @type {T} */
  let value;
  try { const raw = localStorage.getItem(key); value = raw ? JSON.parse(raw) : initial; } catch { value = initial; }
  return {
    get: () => value,
    set: (v) => { value = v; try { localStorage.setItem(key, JSON.stringify(v)); } catch {} },
  };
};

// Helpers for stores that hold a list of ids.
/** @template T @param {import("../types").Store<T[]>} st @param {T} v */
export const has = (st, v) => st.get().includes(v);
/** @template T @param {import("../types").Store<T[]>} st @param {T} v @param {boolean} [on] */
export const toggle = (st, v, on) => {
  const list = st.get().filter((x) => x !== v);
  if (on ?? !has(st, v)) list.push(v);
  st.set(list);
};
