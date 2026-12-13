// Persistent values: localStorage when available, memory otherwise (e.g. private mode).
export const store = (key, initial) => {
  let value;
  try { const raw = localStorage.getItem(key); value = raw ? JSON.parse(raw) : initial; } catch { value = initial; }
  return {
    get: () => value,
    set: (v) => { value = v; try { localStorage.setItem(key, JSON.stringify(v)); } catch {} },
  };
};

// Helpers for stores that hold a list of ids.
export const has = (st, v) => st.get().includes(v);
export const toggle = (st, v, on) => {
  const list = st.get().filter((x) => x !== v);
  if (on ?? !has(st, v)) list.push(v);
  st.set(list);
};
