// DOM helpers.
// Typed as HTMLElement for convenience: callers only query ids/classes that exist in the shell.
/** @param {string} s @param {ParentNode} [el] @returns {HTMLElement} */
export const $ = (s, el = document) => /** @type {HTMLElement} */ (el.querySelector(s));
/** @param {string} s @param {ParentNode} [el] @returns {HTMLElement[]} */
export const $$ = (s, el = document) => /** @type {HTMLElement[]} */ ([...el.querySelectorAll(s)]);
export const root = document.documentElement;
// Escape text for safe use inside HTML templates.
/** @param {unknown} s */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (/** @type {Record<string, string>} */ ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]));
