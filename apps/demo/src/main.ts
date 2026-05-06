import {
  bionicText,
  createBionicController,
  createReaderMode,
  createReadingRuler
} from '@adhd-access/toolkit';
import './styles.css';

const sample = `ADHD Access turns ordinary reading surfaces into calmer, more trackable text. Try the controls on this demo text, then use the same package inside any web app or browser extension.`;

const app = document.querySelector<HTMLElement>('#app');

if (!app) {
  throw new Error('Demo root missing.');
}

app.innerHTML = `
  <section class="workspace" data-adhd-access-skip>
    <header>
      <p class="eyebrow">ADHD Access</p>
      <h1>Toolkit demo</h1>
    </header>
    <label class="editor-label" for="sourceText">Source text</label>
    <textarea id="sourceText" spellcheck="true"></textarea>
    <div class="actions">
      <button id="pageBionic" type="button">Page bionic</button>
      <button id="ruler" type="button">Reading ruler</button>
      <button id="reader" type="button">Reader mode</button>
    </div>
  </section>
  <article class="reader-surface" id="readerSurface">
    <h2>Preview</h2>
    <p id="preview"></p>
  </article>
`;

const textarea = document.querySelector<HTMLTextAreaElement>('#sourceText');
const preview = document.querySelector<HTMLParagraphElement>('#preview');
const surface = document.querySelector<HTMLElement>('#readerSurface');
const pageBionicButton = document.querySelector<HTMLButtonElement>('#pageBionic');
const rulerButton = document.querySelector<HTMLButtonElement>('#ruler');
const readerButton = document.querySelector<HTMLButtonElement>('#reader');

if (!textarea || !preview || !surface || !pageBionicButton || !rulerButton || !readerButton) {
  throw new Error('Demo controls missing.');
}

const sourceInput = textarea;
const previewOutput = preview;
const pageBionic = createBionicController(surface);
const ruler = createReadingRuler();
const reader = createReaderMode({ source: surface, title: 'ADHD Access Preview' });

function renderPreview() {
  pageBionic.disable();
  previewOutput.innerHTML = bionicText(sourceInput.value);
}

function syncButton(button: HTMLButtonElement, enabled: boolean) {
  button.dataset.enabled = String(enabled);
}

sourceInput.value = sample;
renderPreview();

sourceInput.addEventListener('input', renderPreview);

pageBionicButton.addEventListener('click', () => {
  pageBionic.toggle();
  syncButton(pageBionicButton, pageBionic.enabled);
});

rulerButton.addEventListener('click', () => {
  ruler.toggle();
  syncButton(rulerButton, ruler.enabled);
});

readerButton.addEventListener('click', () => {
  reader.toggle();
  syncButton(readerButton, reader.enabled);
});
