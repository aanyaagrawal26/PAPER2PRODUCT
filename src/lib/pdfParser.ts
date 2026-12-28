// pdfjs-dist v5 uses ESM-only builds. We import dynamically to avoid SSR issues.
// Worker source points to the matching v5 CDN build.

export async function parsePDF(
  file: File
): Promise<{ text: string; pageCount: number }> {
  // Dynamic import prevents the module (and its worker reference) from being
  // bundled into the server-side render pass.
  const pdfjs = await import('pdfjs-dist');

  // pdfjs-dist v5 ships as .mjs; the worker must be set before getDocument.
  pdfjs.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    pageTexts.push(pageText);
  }

  return {
    text: pageTexts.join('\n'),
    pageCount: pdf.numPages,
  };
}
