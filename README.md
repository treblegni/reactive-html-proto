# ReactiveHTML v2.0.2

> **AI Disclosure:** Portions of this project were developed with the assistance of an AI (Claude by Anthropic), including code generation and refactoring. All AI-generated and AI-updated code has been reviewed and approved by the project author.

### Overview

ReactiveHTML is a minimal framework for building reactive Web Components. It extends the standard `HTMLElement` class with reactive data, prop binding, event handling, and automatic DOM updates — while staying close to platform APIs.

No build step required. No virtual DOM. No dependencies.

---

## Installation

**npm**
```bash
npm install reactive-html
```

```javascript
import { createReactiveElement, html, whenReady } from 'reactive-html'
```

**CDN (ESM)**
```html
<script type="module">
  import { createReactiveElement, html, whenReady } from 'https://cdn.jsdelivr.net/npm/reactive-html@2/index.js'
</script>
```

---

### Quick Start

```javascript
import { createReactiveElement, html } from 'reactive-html'

function template() {
  return html`
    <div>My name is: ${this.props.name}</div>
    <input value="${this.props.name}">
    <button @click="updateName">Update Name</button>
  `
}

export default createReactiveElement({
  name: 'reactive-web-component',
  template,
  props: ['name'],
  methods: {
    updateName(e) {
      const input = this.dom.querySelector('input')
      this.props.name = input.value
    }
  }
})
```

---

## The `html` Tagged Template

v2 introduces the `html` tag function for use in templates. It auto-escapes interpolated values to prevent XSS, and automatically encodes values in bound (`:attr`) positions so you no longer need to call `encodeAttributeValue` manually.

```javascript
import { createReactiveElement, html } from 'reactive-html'

function template() {
  return html`
    <div>${this.data.userInput}</div>
    <child-component :user="${this.data.user}"></child-component>
  `
}
```

Arrays of `html` results are also supported and will be concatenated:

```javascript
function template() {
  return html`
    <ul>
      ${this.data.items.map(item => html`<li>${item.name}</li>`)}
    </ul>
  `
}
```

---

## The Template Function

The template function defines and renders the component's markup. It returns an `html` tagged template literal. The function is bound to the component's `$rel` context, giving you access to `this.props`, `this.data`, and `this.methods`.

```javascript
import { createReactiveElement, html } from 'reactive-html'

function template() {
  return html`
    <div>
      <h1>${this.props.title}</h1>
      <p>${this.data.description}</p>
    </div>
  `
}

export default createReactiveElement({
  name: 'my-component',
  template,
  props: ['title'],
  data: {
    description: 'Hello from data'
  }
})
```

---

## Props

Props pass data from parent to child components using bound attributes prefixed with `:`. Prop binding is one-way (parent → child).

```javascript
import { createReactiveElement, html } from 'reactive-html'
import MyDescription from './MyDescription'

function template() {
  return html`
    <div>
      <my-description :description="${this.data.text}"></my-description>
    </div>
  `
}

export default createReactiveElement({
  name: 'my-component',
  template,
  components: { MyDescription },
  data: { text: "I'm used to create components" }
})
```

Props are accessed inside the component via `this.props` (in both template and methods):

```javascript
function template() {
  return html`
    <div>${this.props.description}</div>
  `
}

export default createReactiveElement({
  name: 'my-description',
  template,
  props: ['description']
})
```

### Passing Non-Primitive Values

The `html` tag automatically encodes non-primitive values (objects, arrays) when used in a `:attr` position. No manual encoding is needed:

```javascript
function template() {
  const user = { firstName: 'John', lastName: 'Doe', dob: '09/19/1999' }
  return html`
    <user-profile :user="${user}"></user-profile>
  `
}
```

---

## Data & Reactivity

### Reactive Data

The `data` option defines the component's internal state. Mutating a data property automatically schedules a re-render (batched via microtask), so the DOM stays in sync without calling `render()` manually.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  data: {
    count: 0,
    items: []
  },
  methods: {
    increment() {
      this.data.count += 1  // triggers re-render automatically
    }
  }
})
```

### Prop Updates

When a parent updates a bound attribute, the child re-renders automatically. Use the `propsUpdate` lifecycle to run logic before the re-render:

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  props: ['name'],
  propsUpdate(updatedProps) {
    // updatedProps is an array of changed prop names
    console.log('Props changed:', updatedProps)
  }
})
```

### Awaiting Renders

Every call to `render()` (including auto-scheduled ones) returns a promise stored on `$rel.renderPromise`. You can await it to ensure the DOM is fully updated:

```javascript
await this.renderPromise
```

---

## Lifecycles

### `onCreate`

Fires once during construction, before the first render. Use it to set up state that depends on options or attributes.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  onCreate() {
    console.log('Component created')
  }
})
```

### `preRender`

Fires before each render cycle.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  preRender() {
    console.log('About to render')
  }
})
```

### `postRender`

Fires after each render cycle, once the DOM has been updated.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  postRender() {
    const button = this.dom.querySelector('button')
    console.log('DOM ready:', button)
  }
})
```

### `propsUpdate`

Fires before a re-render triggered by a prop change. Receives an array of changed prop names.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  props: ['name'],
  propsUpdate(updatedProps) {
    if (updatedProps.includes('name')) {
      this.data.displayName = this.props.name.toUpperCase()
    }
  }
})
```

---

## Events

### Emitting Events

Call `this.emitEvent(name, value)` from within a method to broadcast a change. The event travels up to the nearest parent that declares it as a trigger.

```javascript
methods: {
  handleChange(e) {
    this.emitEvent('change', e.target.value)
  }
}
```

### Action (`@`) Attributes — External

Parent components listen for child events using `@event` attributes on the child tag. The value must be the name of a handler method on the parent. Declare the event in `triggers` so the parent subscribes to it.

```javascript
function template() {
  return html`
    <child-component @change="handleChange"></child-component>
  `
}

export default createReactiveElement({
  name: 'parent-component',
  template,
  triggers: ['change'],
  methods: {
    handleChange(value, context) {
      console.log('Received:', value, 'from:', context.caller)
    }
  }
})
```

The handler receives two parameters:
- `value` — the value passed by the child
- `context` — the props and ID of the calling component

### Action (`@`) Attributes — Internal

Use `@event` on standard HTML elements inside the template to attach DOM event listeners. The handler receives the native event:

```javascript
function template() {
  return html`
    <button @click="handleClick">Click me</button>
  `
}

export default createReactiveElement({
  name: 'my-component',
  template,
  methods: {
    handleClick(event) {
      console.log('Clicked:', event)
    }
  }
})
```

Internal action attributes do not need to be declared in `triggers`.

---

## DOM Access

Access the component's shadow root via `this.dom`. The standard Element API is available for querying and manipulating the shadow DOM.

```javascript
export default createReactiveElement({
  name: 'my-component',
  template,
  postRender() {
    const button = this.dom.querySelector('button')
    console.log(button)
  }
})
```

### Cross-Shadow DOM Queries

Use `customQuerySelector` and `customQuerySelectorAll` to query across nested shadow roots:

```javascript
postRender() {
  const el = this.customQuerySelector('.my-class')
  const all = this.customQuerySelectorAll('input')
}
```

---

## Slots

Slot content placed inside the custom element tag is projected into the named `<slot>` in the template:

```html
<my-component>
  <div slot="slot-one">Render me!</div>
</my-component>
```

```javascript
function template() {
  return html`
    <div>
      <h1>My Component</h1>
      <slot name="slot-one"></slot>
    </div>
  `
}

export default createReactiveElement({
  name: 'my-component',
  template
})
```

---

## Bootstrap: `whenReady`

`whenReady` is the default export from `reactive-html`. It returns a promise that resolves once all custom elements on the page (including those inside shadow roots) are defined and ready. Call it at your app's entry point to avoid flash-of-unstyled content or early render races.

```javascript
import whenReady from 'reactive-html'

whenReady().then(() => {
  document.body.classList.remove('loading')
})
```

Or with the named export:

```javascript
import { whenReady } from 'reactive-html'

await whenReady(document.body)
```
