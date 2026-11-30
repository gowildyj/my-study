// One translation control for all language subjects. Translation is visible first.
export function createTranslationToggle(target, {visible = true, onChange} = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'vocabulary-control translation-toggle';
  function update() {
    target.classList.toggle('translations-hidden', !visible);
    button.textContent = visible ? '번역 숨기기' : '번역 보기';
    button.setAttribute('aria-pressed', String(visible));
  }
  button.addEventListener('click', () => { visible = !visible; update(); onChange?.(visible); });
  update();
  return button;
}

export function markTranslation(node) {
  node.dataset.studyTranslation = '';
  return node;
}

export function isMultipleChoice(question) {
  return question && (question.type === undefined || question.type === 'choice') &&
    Array.isArray(question.options) && question.options.length >= 2 &&
    question.options.every(option => typeof option === 'string') &&
    Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length;
}
