// Each study runs in its own document. Keep changes in memory until the page closes.
window.signaturePreview = {
  widgetState: undefined,
  async setWidgetState(value) { this.widgetState = value; },
};

const settings = [];
window.Tweak = class Appearance {
  constructor({container, onChange}) {
    this.container = container;
    this.onChange = onChange;
    this.group = document.createElement('div');
    document.getElementById('controls').append(this.group);
    settings.push(this);
  }
  add(type, obj, key, {label, min, max, step = 1, unit = ''}) {
    const wrap = document.createElement('label');
    const input = document.createElement('input');
    const value = document.createElement('output');
    input.type = type;
    if (type === 'range') Object.assign(input, {min, max, step});
    if (type === 'checkbox') input.checked = obj[key];
    else input.value = obj[key];
    const update = () => {
      value.textContent = type === 'range' ? obj[key] + unit : '';
    };
    update();
    input.addEventListener('input', () => {
      obj[key] = type === 'checkbox' ? input.checked : type === 'range' ? input.valueAsNumber : input.value;
      update();
      this.onChange();
    });
    wrap.append(label, input, value);
    this.group.append(wrap);
  }
  addSlider(...args) { this.add('range', ...args); }
  addToggle(...args) { this.add('checkbox', ...args); }
  addColorPicker(...args) { this.add('color', ...args); }
};

document.addEventListener('DOMContentLoaded', () => {
  const variants = [...document.querySelectorAll('.viz-carousel > [data-variant]')];
  const nav = document.getElementById('variantMenu');
  const show = name => {
    variants.forEach(panel => { panel.hidden = panel.dataset.variant !== name; });
    for (const button of nav.children) button.setAttribute('aria-pressed', String(button.textContent === name));
    for (const {container, group} of settings) group.hidden = !!container.closest('[hidden]');
  };
  for (const panel of variants) {
    const button = document.createElement('button');
    button.textContent = panel.dataset.variant;
    button.onclick = () => show(panel.dataset.variant);
    nav.append(button);
  }
  document.querySelector('.options').hidden = !settings.length;
  show(document.body.dataset.default || variants[0]?.dataset.variant);
});
