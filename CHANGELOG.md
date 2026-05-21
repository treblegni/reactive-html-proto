# Changelog

## v2 — AI-Assisted Collaboration (treblegni + Claude)

**Security**
- Added `sanitizeObject` to strip prototype-polluting keys from objects
- Introduced `RHTML_TRUSTED` symbol to verify events originate from ReactiveHTML internals
- Fixed event handler to reject untrusted or external events

**Rendering**
- Replaced full `innerHTML` replacement with DOM morphing (`morphDOM`) to preserve element state across re-renders
- Data mutations now auto-schedule a re-render via microtask (batched)
- Added `renderPromise` to allow awaiting a render cycle

**API**
- `html` tag function now handles auto-escaping and `:attr` encoding automatically — manual `encodeAttributeValue` calls no longer needed
- `createReactiveElement` now registers the component with `customElements.define` internally
- Added `whenReady()` bootstrap utility to await all custom elements before app init
- Added `onCreate` and `preRender` lifecycle hooks

**Documentation**
- Rewrote README to reflect v2 API, removing all v1 patterns
- Added AI disclosure

---

## v2 — Early Development (treblegni)

- Bootstrapped v2 architecture; moved component state into `$rel`
- Introduced `html` tag function for template sanitization
- Fixed `emitEvent` — events were not propagating correctly
- Patched security vulnerabilities
- Code cleanup and removal of debug logs

---

## v1 (treblegni)

- Initial implementation of `ReactiveHTMLElement`
- `createReactiveElement` factory, prop binding, action attributes, slots, shadow DOM utilities
