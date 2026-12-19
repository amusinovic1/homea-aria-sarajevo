'use strict';

const products = [...document.querySelectorAll('.product')];
const filters = document.querySelector('#filters');
const filterStatus = document.querySelector('#filter-status');
const filterButtons = [...filters.querySelectorAll('button')];
filterButtons.forEach((filter) => {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
    products.forEach((product) => { product.hidden = category !== 'all' && product.dataset.category !== category; });
    filterStatus.textContent = `Broj prikazanih artikala: ${products.filter((product) => !product.hidden).length}.`;
  });
});
filters.hidden = false;

const card = document.querySelector('#form-card');
const form = document.querySelector('#stock-form');
const manual = document.querySelector('#manual');
const manualLabel = document.querySelector('#manual-label');
const variant = document.querySelector('#variant');
const quantity = document.querySelector('#quantity');
const note = document.querySelector('#note');
const selection = document.querySelector('#selection');
const selectedPhoto = document.querySelector('#selected-photo');
const selectedName = document.querySelector('#selected-name');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const copyStatus = document.querySelector('#copy-status');
let selected;

function showForm() {
  form.hidden = false;
  draft.hidden = true;
}

function renderSelection() {
  selection.hidden = !selected;
  manualLabel.hidden = Boolean(selected);
  manual.disabled = Boolean(selected);
  manual.setCustomValidity('');
  if (selected) {
    selectedPhoto.src = selected.photo;
    selectedName.textContent = selected.title;
  } else {
    selectedPhoto.removeAttribute('src');
    selectedName.textContent = '';
  }
  showForm();
}

products.forEach((product) => product.querySelector('.select-product').addEventListener('click', () => {
  if (!selected || selected.sku !== product.dataset.sku) {
    variant.value = '';
    quantity.value = '1';
    note.value = '';
  }
  selected = {
    title: product.dataset.name,
    sku: product.dataset.sku,
    photo: product.querySelector('img').getAttribute('src'),
    spec: product.querySelector('.spec').textContent,
    url: product.querySelector('.product-source').href,
  };
  renderSelection();
}));
function requestAnother() {
  if (selected) {
    variant.value = '';
    quantity.value = '1';
    note.value = '';
  }
  selected = undefined;
  renderSelection();
}
document.querySelector('#custom-request').addEventListener('click', requestAnother);
document.querySelector('#clear').addEventListener('click', () => {
  requestAnother();
  manual.focus();
});
manual.addEventListener('input', () => manual.setCustomValidity(''));
card.hidden = false;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const article = selected ? selected.title : manual.value.trim();
  if (!selected) manual.setCustomValidity(article ? '' : 'Unesite naziv, šifru ili link artikla.');
  if (!form.reportValidity()) return;

  const lines = ['Pozdrav, možete li provjeriti dostupnost u HOMEA poslovnici u ARIA Mall-u?', '', `Artikal: ${article}`];
  if (selected) lines.push(`Šifra: ${selected.sku}`, `Iz kataloga: ${selected.spec}`, selected.url);
  if (variant.value.trim()) lines.push(`Željena mjera ili boja: ${variant.value.trim()}`);
  lines.push(`Količina: ${quantity.value}`);
  if (note.value.trim()) lines.push(`Napomena: ${note.value.trim()}`);
  lines.push('', 'Hvala!');
  draftText.textContent = lines.join('\n');
  copyStatus.textContent = '';
  form.hidden = true;
  draft.hidden = false;
  draft.querySelector('h3').focus();
});
document.querySelector('#edit').addEventListener('click', () => {
  showForm();
  (selected ? variant : manual).focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.textContent);
    copyStatus.textContent = 'Upit je kopiran. Zalijepite ga u Instagram poruku.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draftText);
    const textSelection = window.getSelection();
    textSelection.removeAllRanges();
    textSelection.addRange(range);
    copyStatus.textContent = 'Upit je označen za kopiranje.';
  }
});

const map = document.querySelector('#map');
const canvas = document.querySelector('#map-canvas');
map.addEventListener('toggle', () => {
  if (!map.open || canvas.childElementCount) return;
  const iframe = document.createElement('iframe');
  iframe.title = 'ARIA Mall, Trg djece Sarajeva 1';
  iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.4114%2C43.8552%2C18.4221%2C43.8615&layer=mapnik&marker=43.8583333%2C18.4167274';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  canvas.append(iframe);
});
