// Draws every page of a PDF as a picture. The browser's own PDF viewer isn't used because phones can't show a PDF
// inside a page. Loaded only when a preview is opened, so it adds nothing to the first page load.
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker';

GlobalWorkerOptions.workerPort = new PdfWorker();
const docs = new Map(); // one download per file, however often it's opened

// Gives the pages one at a time as <canvas> elements, so page 1 shows without waiting for the rest.
// 1600px wide: sharp enough to zoom into on a phone.
export async function* pdfPages(url, name) {
  if (!docs.has(url)) docs.set(url, getDocument({ url, isEvalSupported: false }).promise);
  let doc;
  try { doc = await docs.get(url); } catch (e) { docs.delete(url); throw e; }
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: 1600 / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${name}, page ${n} of ${doc.numPages}`);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    yield { canvas, total: doc.numPages };
  }
}
