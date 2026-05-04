import { createReactiveElement } from 'reactive-html'

function template() {
  return `
    <input type="text" value="${this.props.value}" @input="updateValue">
  `
}

export default createReactiveElement({
  template,
  props: ['value'],
  name: 'text-field',
  postRender() {
    if (!this._mounted) {
      this.dom.querySelector('input').focus()
      this._mounted = true
    }
  },
  methods: {
    updateValue(e) {
      this.emitEvent('change', e.target.value)
    }
  }
})