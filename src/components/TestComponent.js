import { createReactiveElement, html } from 'reactive-html'
import TextField from './TextField'

function template() {
  return html`
    <div class="flex flex-col w-72 p-4 gap-2">
      <h2 class="cursor-pointer text-red-800 text-3xl font-semibold" @click="handleTitleClick">${this.props.title}</h2>
      <h2>${this.data.myTitle}</h2>
      <span>${this.data.myObject.name} - object value</span>
      ${this.data.items.map(item => html`<span key="${item.id}">${item.name}</span>`)}
      <a role="button" class="flex items-center justify-center border rounded-lg h-10 px-6 cursor-pointer" @click="updateItems">Update Items</a>
      <text-field :value="${this.data.myObject.name}" @change="handleInput"></text-field>
      ${this.data.test && this.data.myObject.name || 'Not found'}
    </div>
  `
}

export default createReactiveElement({
  template,
  components: {
    TextField
  },
  name: 'test-component',
  props: ['title'],
  triggers: ['change'],
  data: {
    test: 'test',
    myTitle: 'Subtitle',
    myObject: {
      name: 'This is bound',
      value: 42
    },
    items: [
      { id: 1, name: 'Item 1' },
      { id: 2, name: 'Item 2' },
      { id: 3, name: 'Item 3' }
    ]
  },
  methods: {
    updateItems() {
      this.data.items = [
        ...this.data.items,
        { id: 3, name: 'Updated Item 3' }
      ]
      // Will update test too
      this.data.test = 'updated test'
    },
    handleInput(value) {
      this.data.myObject = {
        ...this.data.myObject,
        name: value
      }
    }
  }
})