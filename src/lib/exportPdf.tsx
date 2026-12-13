'use client';

import { createRoot } from 'react-dom/client';
import { ensureDataUrls } from './imageUtils';
import type { Programme } from './types';

export interface ExportOptions {
  bleed: boolean;
  cropMarks: boolean;
  quality: 'standard' | 'high';
}

const BLEED_PX = 12; // ~3mm at 96dpi
const A4_W = 794;
const A4_H = 1123;

function CropMarks() {
  const line = { background: '#000', position: 'absolute' as const };
  const len = BLEED_PX - 2;
  const off = 1;
  return (
    <>
      {/* top-left */}
      <div style={{ ...line, left: off, top: off, width: len, height: 1 }} />
      <div style={{ ...line, left: off, top: off, width: 1, height: len }} />
      {/* top-right */}
      <div style={{ ...line, right: off, top: off, width: len, height: 1 }} />
      <div style={{ ...line, right: off, top: off, width: 1, height: len }} />
      {/* bottom-left */}
      <div style={{ ...line, left: off, bottom: off, width: len, height: 1 }} />
      <div style={{ ...line, left: off, bottom: off, width: 1, height: len }} />
      {/* bottom-right */}
      <div style={{ ...line, right: off, bottom: off, width: len, height: 1 }} />
      <div style={{ ...line, right: off, bottom: off, width: 1, height: len }} />
    </>
  );
}

async function waitForImages(container: HTMLElement, timeoutMs = 15000) {
  const imgs = Array.from(container.querySelectorAll('img'));
  const start = Date.now();
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) return resolve();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          if (Date.now() - start > timeoutMs) resolve();
        }),
    ),
  );
}

/**
 * Render every page offscreen at full A4 size, rasterise at high resolution
 * and assemble a print-ready PDF (A4, optional 3mm bleed + crop marks).
 */
export async function exportProgrammeToPdf(
  programme: Programme,
  options: ExportOptions,
  onProgress: (done: number, total: number) => void,
): Promise<void> {
  const { toPng } = await import('html-to-image');
  const { jsPDF } = await import('jspdf');
  const React = await import('react');
  const { default: PageRenderer } = await import('@/components/PageRenderer');

  // 1 · Make every image canvas-safe (data URLs)
  const safeProgramme = await ensureDataUrls(programme);

  // 2 · Mount an offscreen render of all pages
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-12000px;top:0;z-index:-1;';
  document.body.appendChild(container);
  const root = createRoot(container);

  const bleed = options.bleed || options.cropMarks;
  const pad = bleed ? BLEED_PX : 0;

  root.render(
    <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
      {safeProgramme.pages.map((page, i) => (
        <div
          key={page.id}
          data-export-page="true"
          style={{
            position: 'relative',
            padding: pad,
            background: page.background || '#ffffff',
            width: A4_W + pad * 2,
            height: A4_H + pad * 2,
          }}
        >
          <PageRenderer page={page} pageIndex={i} totalPages={safeProgramme.pages.length} clubName={safeProgramme.clubName} interactive={false} />
          {options.cropMarks && <CropMarks />}
        </div>
      ))}
    </div>,
  );

  try {
    // 3 · Wait for fonts + images
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 350));
    await waitForImages(container);

    // 4 · Rasterise each page and build the PDF
    const pixelRatio = options.quality === 'high' ? 3 : 2;
    const pageWmm = bleed ? 216 : 210;
    const pageHmm = bleed ? 303 : 297;
    const pdf = new jsPDF({ unit: 'mm', format: [pageWmm, pageHmm], orientation: 'portrait' });
    pdf.setProperties({
      title: safeProgramme.title,
      author: safeProgramme.clubName,
      subject: 'Anniversary programme',
      creator: 'Programme Designer',
    });

    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-export-page]'));
    for (let i = 0; i < nodes.length; i++) {
      const dataUrl = await toPng(nodes[i], {
        pixelRatio,
        cacheBust: false,
        skipFonts: false,
      });
      if (i > 0) pdf.addPage([pageWmm, pageHmm], 'portrait');
      pdf.addImage(dataUrl, 'PNG', 0, 0, pageWmm, pageHmm);
      onProgress(i + 1, nodes.length);
    }

    const filename = `${safeProgramme.title.replace(/[^\w\- ]+/g, '').trim() || 'programme'}.pdf`;
    pdf.save(filename);
  } finally {
    root.unmount();
    container.remove();
  }
}
