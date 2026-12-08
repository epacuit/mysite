import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

const section = document.querySelector<HTMLElement>('#lecture-slides')!;
const reader = section.querySelector<HTMLElement>('#slide-reader')!;
const stage = reader.querySelector<HTMLElement>('.slide-stage')!;
const message = reader.querySelector<HTMLElement>('.reader-message')!;
const counter = reader.querySelector('output')!;
const previous = reader.querySelector<HTMLButtonElement>('[data-previous]')!;
const next = reader.querySelector<HTMLButtonElement>('[data-next]')!;
const fullscreen = reader.querySelector<HTMLButtonElement>('[data-fullscreen]')!;
let selected: HTMLAnchorElement | undefined;
let loading: PDFDocumentLoadingTask | undefined;
let pdf: PDFDocumentProxy | undefined;
let rendering: RenderTask | undefined;
let pageNumber = 1;
let revision = 0;

function updateControls() {
  previous.disabled = !pdf || pageNumber <= 1;
  next.disabled = !pdf || pageNumber >= pdf.numPages;
  counter.textContent = pdf ? `${pageNumber} / ${pdf.numPages}` : '';
}

function resetReader() {
  revision++;
  rendering?.cancel();
  rendering = undefined;
  if (loading) void loading.destroy().catch(() => {});
  loading = undefined;
  pdf = undefined;
  pageNumber = 1;
  selected?.setAttribute('aria-expanded', 'false');
  selected = undefined;
  stage.replaceChildren();
  updateControls();
}

function showMessage(text: string) {
  message.textContent = text;
  message.hidden = !text;
}

function showError(error: unknown) {
  console.warn('Unable to display the lecture slide.', error);
  stage.replaceChildren();
  stage.hidden = true;
  stage.setAttribute('aria-busy', 'false');
  showMessage('This slide could not be displayed. Use Download PDF to read the deck.');
}

async function showPage(number: number) {
  if (!pdf || number < 1 || number > pdf.numPages) return;
  const current = ++revision;
  rendering?.cancel();
  pageNumber = number;
  updateControls();
  stage.hidden = false;
  stage.setAttribute('aria-busy', 'true');
  try {
    const page = await pdf.getPage(number);
    if (current !== revision) return;
    const width = Math.min(2560, Math.max(1600, screen.width * devicePixelRatio));
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.setAttribute('role', 'img');
    rendering = page.render({ canvas, viewport });
    const [, text] = await Promise.all([rendering.promise, page.getTextContent()]);
    if (current !== revision) return;
    canvas.setAttribute('aria-label', `Slide ${number}. ${text.items.map(item => 'str' in item ? item.str : '').join(' ')}`);
    stage.replaceChildren(canvas);
    stage.setAttribute('aria-busy', 'false');
    showMessage('');
  } catch (error) {
    if (current === revision) showError(error);
  }
}

async function openDeck(link: HTMLAnchorElement) {
  resetReader();
  const current = revision;
  selected = link;
  link.setAttribute('aria-expanded', 'true');
  link.closest('li')!.append(reader);
  reader.setAttribute('aria-label', link.dataset.title + ' slide reader');
  reader.hidden = false;
  stage.hidden = false;
  stage.setAttribute('aria-busy', 'true');
  showMessage('Loading slides…');
  reader.focus({ preventScroll: true });
  reader.scrollIntoView({ block: 'nearest' });
  try {
    const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    if (current !== revision) return;
    GlobalWorkerOptions.workerSrc = workerUrl;
    loading = getDocument({ url: link.href });
    const loaded = await loading.promise;
    if (current !== revision) return;
    pdf = loaded;
    await showPage(1);
  } catch (error) {
    if (current === revision) showError(error);
  }
}

function closeReader() {
  const link = selected;
  if (document.fullscreenElement === reader) void document.exitFullscreen().catch(() => {});
  reader.hidden = true;
  resetReader();
  link?.focus();
}

for (const link of section.querySelectorAll<HTMLAnchorElement>('.deck-link')) {
  link.setAttribute('aria-controls', reader.id);
  link.setAttribute('aria-expanded', 'false');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link === selected) closeReader();
    else void openDeck(link);
  });
}

previous.addEventListener('click', () => void showPage(pageNumber - 1));
next.addEventListener('click', () => void showPage(pageNumber + 1));
reader.querySelector('[data-close]')!.addEventListener('click', closeReader);
reader.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    void showPage(pageNumber + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement === reader) await document.exitFullscreen();
    else await reader.requestFullscreen();
  } catch {
    showMessage('Full screen is unavailable in this browser.');
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement === reader ? 'Exit full screen' : 'Full screen';
});
