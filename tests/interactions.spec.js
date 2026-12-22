// Run: node --test tests/interactions.spec.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function setup() {
  let handler;
  const answer = { hidden: true };
  const button = { expanded: 'false', addEventListener: (_, cb) => handler = cb, getAttribute: key => key === 'aria-controls' ? 'answer' : button.expanded, setAttribute: (_, value) => button.expanded = value };
  const document = { body: { classList: { contains: () => false } }, getElementById: id => id === 'answer' ? answer : null, querySelector: () => null, querySelectorAll: selector => selector === '.faq-button' ? [button] : [], addEventListener: () => {} };
  vm.runInNewContext(fs.readFileSync('script.js', 'utf8'), { document, window: { addEventListener: () => {} } });
  return { answer, button, click: () => handler() };
}
test('FAQ opens the selected answer and reports expanded state', () => {
  const ui = setup(); ui.click();
  assert.equal(ui.answer.hidden, false);
  assert.equal(ui.button.expanded, 'true');
});
test('FAQ closes the selected answer on a second click', () => {
  const ui = setup(); ui.click(); ui.click();
  assert.equal(ui.answer.hidden, true);
  assert.equal(ui.button.expanded, 'false');
});
