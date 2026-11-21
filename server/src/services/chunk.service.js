/**
 * Chunking Service: splits page-level text into overlapping chunks
 * while tracking pageStart and pageEnd for citation provenance.
 */

export function createChunksFromPages(pages, options = {}) {
  const chunkSize = options.chunkSize || 800;
  const chunkOverlap = options.chunkOverlap || 150;

  if (!pages || pages.length === 0) {
    return [];
  }

  const chunks = [];
  let chunkIndex = 0;

  // Flatten text with page boundary markers
  // Each segment: { text, pageNumber }
  const segments = [];
  for (const page of pages) {
    if (!page.text || page.text.trim().length === 0) continue;

    // Split page into paragraphs or sentences
    const paragraphs = page.text.split(/\n\s*\n/);
    for (const para of paragraphs) {
      const cleanPara = para.trim();
      if (cleanPara.length > 0) {
        segments.push({
          text: cleanPara,
          pageNumber: page.pageNumber,
        });
      }
    }
  }

  if (segments.length === 0) {
    return [];
  }

  let currentChunkText = '';
  let currentPageStart = segments[0].pageNumber;
  let currentPageEnd = segments[0].pageNumber;

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];

    // If segment alone exceeds chunkSize, break it into smaller parts
    if (segment.text.length > chunkSize) {
      let startIdx = 0;
      while (startIdx < segment.text.length) {
        const slice = segment.text.slice(startIdx, startIdx + chunkSize);
        chunks.push({
          chunkIndex: chunkIndex++,
          text: slice,
          pageStart: segment.pageNumber,
          pageEnd: segment.pageNumber,
          tokenCount: Math.ceil(slice.length / 4),
        });
        startIdx += chunkSize - chunkOverlap;
      }
      currentChunkText = '';
      continue;
    }

    const prospectiveText = currentChunkText ? `${currentChunkText}\n\n${segment.text}` : segment.text;

    if (prospectiveText.length <= chunkSize) {
      currentChunkText = prospectiveText;
      currentPageEnd = segment.pageNumber;
    } else {
      // Finalize current chunk
      if (currentChunkText.length > 0) {
        chunks.push({
          chunkIndex: chunkIndex++,
          text: currentChunkText,
          pageStart: currentPageStart,
          pageEnd: currentPageEnd,
          tokenCount: Math.ceil(currentChunkText.length / 4),
        });
      }

      // Start new chunk with overlap from the tail of currentChunkText if possible
      const overlapText = currentChunkText.slice(-chunkOverlap);
      currentChunkText = overlapText ? `${overlapText} ${segment.text}` : segment.text;
      currentPageStart = segment.pageNumber;
      currentPageEnd = segment.pageNumber;
    }
  }

  // Push remaining buffer
  if (currentChunkText.trim().length > 0) {
    chunks.push({
      chunkIndex: chunkIndex++,
      text: currentChunkText.trim(),
      pageStart: currentPageStart,
      pageEnd: currentPageEnd,
      tokenCount: Math.ceil(currentChunkText.length / 4),
    });
  }

  return chunks;
}
