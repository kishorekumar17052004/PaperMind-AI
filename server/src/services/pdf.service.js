import fs from 'fs';
import pdfParse from 'pdf-parse';

/**
 * Normalizes extracted text: cleans up excessive blanks, line breaks, control characters,
 * while preserving paragraph structure and scientific notation.
 */
export function normalizeExtractedText(text) {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // remove non-printable control chars except \t and \n
    .replace(/[ \t]+/g, ' ') // collapse horizontal spaces
    .replace(/\n{3,}/g, '\n\n') // collapse multiple blank lines
    .trim();
}

/**
 * Extracts page-aware text from a PDF buffer or file path.
 * Returns { pageCount, pages: [{ pageNumber, text }], totalCharacters }
 */
export async function extractPdfText(filePath) {
  const dataBuffer = await fs.promises.readFile(filePath);

  const pages = [];
  let pageIndex = 1;

  const options = {
    pagerender: async function (pageData) {
      const textContent = await pageData.getTextContent();
      let text = '';
      let lastY;

      for (const item of textContent.items) {
        if (lastY === undefined || lastY === item.transform[5]) {
          text += item.str;
        } else {
          text += '\n' + item.str;
        }
        lastY = item.transform[5];
      }

      const normalized = normalizeExtractedText(text);
      pages.push({
        pageNumber: pageIndex++,
        text: normalized,
      });

      return text;
    },
  };

  const parsed = await pdfParse(dataBuffer, options);

  const totalCharacters = pages.reduce((acc, p) => acc + p.text.length, 0);

  // If extraction yielded essentially no text (< 50 chars total), it's likely scanned or corrupted
  if (totalCharacters < 50) {
    const error = new Error('PDF appears to be scanned or contains insufficient extractable text (OCR not supported in MVP)');
    error.code = 'UNREADABLE_PDF';
    error.pageCount = parsed.numpages || pages.length;
    throw error;
  }

  return {
    pageCount: parsed.numpages || pages.length,
    pages,
    totalCharacters,
  };
}
