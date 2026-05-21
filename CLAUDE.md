# ReactiveHTML — Claude Context

## Project Overview

ReactiveHTML is a minimal framework for building reactive Web Components. It wraps the native `HTMLElement` class with reactive data, prop binding, event handling, and automatic DOM updates.

- **v2** lives in `modules/reactive-html-v2/` — active development, aliased as `reactive-html` in `package.json`
- The test app uses Vite + Tailwind CSS v4

---

## Key Files

| Path | Purpose |
|------|---------|
| `modules/reactive-html-v2/index.js` | Core library — all v2 source |
| `src/components/TestComponent.js` | Primary test component, demonstrates v2 API |
| `src/components/TextField.js` | Child component used by TestComponent |
| `src/main.js` | App entry point |
| `CHANGELOG.md` | History of changes by author |
| `README.md` | Public-facing API documentation |

---

## v2 API Conventions

- `createReactiveElement(options)` — factory that defines and registers the custom element
- `html` tagged template — auto-escapes interpolated values; auto-encodes `:attr` bound values
- Template function `this` is bound to `$rel` — use `this.props`, `this.data`, `this.dom`, `this.emitEvent()`
- Methods `this` is also bound to `$rel` — same access as template
- Data mutations auto-schedule a re-render via microtask (no manual `render()` needed)
- `whenReady()` — default export; resolves when all custom elements on the page are defined

### `createReactiveElement` Options

```js
createReactiveElement({
  name,        // custom element tag name (required)
  template,    // function returning an html`` tagged template
  props,       // array of prop name strings
  data,        // plain object — becomes a reactive Proxy
  methods,     // object of functions, bound to $rel
  triggers,    // array of event names to listen for from children
  onCreate,    // lifecycle: fires once on construction
  preRender,   // lifecycle: fires before each render
  postRender,  // lifecycle: fires after DOM is updated
  propsUpdate, // lifecycle: fires before re-render on prop change; receives array of changed prop names
})
```

---

## Patterns to Follow

```js
// Correct — v2 template using html tag and $rel context
function template() {
  return html`<div>${this.props.title}</div>`
}

// Correct — data mutation triggers auto re-render
methods: {
  update() {
    this.data.count += 1
  }
}
```

## Patterns to Avoid (v1)

```js
// Wrong — v1 destructured instance parameter
const template = ({ props, data }) => `<div>${props.title}</div>`

// Wrong — manual render call (not needed in v2)
this.render()

// Wrong — manual encodeAttributeValue (html tag handles this)
encodeAttributeValue(myObject)

// Wrong — defining the element manually (createReactiveElement does this)
customElements.define('my-component', class extends ReactiveHTMLElement { ... })
```

---

## Planned Improvements

- **Fine-grained bindings:** Full re-render on data change works; per-expression DOM updates are a future improvement.
- **Dependencies option:** `whenDefined` is used inside `render()`; an explicit `components`/`dependencies` option for declaring child elements is not yet implemented.
- **Web Component alignment audit:** Review remaining custom machinery against native Web Component APIs.

---

## Publishing to npm

The publishable package lives in `modules/reactive-html-v2/`. To publish:

```bash
cd modules/reactive-html-v2
npm publish
```

The `files` field in the library's `package.json` controls what gets included: `index.js`, `README.md`, and `LICENSE`.

**Keep in sync:** `modules/reactive-html-v2/README.md` is a copy of the root `README.md`. After updating the root README, copy it across:

```bash
cp README.md modules/reactive-html-v2/README.md
```

---

## Notes

- This project is a collaboration between treblegni (project author) and Claude. All AI-generated or AI-updated code has been reviewed and approved by the author.
- Run the dev server with `npm run dev`.
- The root `package.json` is for the Vite test/demo environment, not the library.
