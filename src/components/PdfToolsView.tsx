import { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  Image as ImageIcon,
  Layers,
  Scissors,
  Upload,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
} from 'lucide-react';
import type { UIStrings } from '../data/translations';

interface PdfToolsViewProps {
  t: UIStrings;
  onNotify: (title: string, body: string) => void;
}

interface ImageEntry {
  id: string;
  name: string;
  dataUrl: string;
}

export function PdfToolsView({ t, onNotify }: PdfToolsViewProps) {
  const [tool, setTool] = useState<'img2pdf' | 'txt2pdf' | 'merge' | 'split'>('img2pdf');
  const [busy, setBusy] = useState(false);

  // Images -> PDF
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [imgOrientation, setImgOrientation] = useState<'p' | 'l'>('p');
  const [imgTitle, setImgTitle] = useState('TotalBook-Notes');
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  // Text -> PDF
  const [noteTitle, setNoteTitle] = useState('My Study Notes');
  const [noteSubject, setNoteSubject] = useState('Physics / General Revision');
  const [noteBody, setNoteBody] = useState('');
  const [noteFontSize, setNoteFontSize] = useState(12);

  // Merge PDFs
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const mergeInputRef = useRef<HTMLInputElement | null>(null);

  // Split PDF
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitPagesText, setSplitPagesText] = useState('1-2');
  const [splitTotalPages, setSplitTotalPages] = useState(0);
  const splitInputRef = useRef<HTMLInputElement | null>(null);

  const downloadBlob = (bytes: Uint8Array, filename: string) => {
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImagePick = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, { id: 'img-' + Date.now() + Math.random(), name: file.name, dataUrl: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const convertImagesToPdf = async () => {
    if (images.length === 0) return;
    setBusy(true);
    try {
      const pdf = new jsPDF({ orientation: imgOrientation, unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 10;

      for (let i = 0; i < images.length; i += 1) {
        if (i > 0) pdf.addPage();
        const img = new window.Image();
        img.src = images[i].dataUrl;
        await new Promise((res) => {
          img.onload = res;
          img.onerror = res;
        });
        const maxW = pageW - margin * 2;
        const maxH = pageH - margin * 2;
        const ratio = Math.min(maxW / (img.width || 1), maxH / (img.height || 1));
        const w = (img.width || 100) * ratio;
        const h = (img.height || 100) * ratio;
        const x = (pageW - w) / 2;
        const y = (pageH - h) / 2;
        const fmt = images[i].dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        pdf.addImage(images[i].dataUrl, fmt, x, y, w, h);
      }

      pdf.save(`${imgTitle.trim() || 'TotalBook-Notes'}.pdf`);
      onNotify('PDF Created!', `Converted ${images.length} image(s) into a crisp A4 PDF.`);
    } catch {
      onNotify('Conversion Error', 'Please try JPG or PNG images.');
    } finally {
      setBusy(false);
    }
  };

  const convertTextToPdf = () => {
    if (!noteBody.trim()) {
      onNotify('Write some notes first', 'Paste or type study notes before exporting PDF.');
      return;
    }
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 18;
    const maxW = pdf.internal.pageSize.getWidth() - margin * 2;
    const pageH = pdf.internal.pageSize.getHeight();

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text(noteTitle.trim() || 'Study Notes', margin, 22);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(95, 95, 90);
    pdf.text(`${noteSubject}  •  Generated free with TotalBook`, margin, 29);

    pdf.setDrawColor(210, 205, 192);
    pdf.line(margin, 33, pdf.internal.pageSize.getWidth() - margin, 33);

    pdf.setTextColor(28, 27, 24);
    pdf.setFontSize(noteFontSize);
    const lines = pdf.splitTextToSize(noteBody, maxW) as string[];
    let y = 42;
    const lineStep = noteFontSize * 0.48;

    lines.forEach((line) => {
      if (y > pageH - margin) {
        pdf.addPage();
        y = margin + 4;
      }
      pdf.text(line, margin, y);
      y += lineStep;
    });

    pdf.save(`${noteTitle.trim().replace(/\s+/g, '-') || 'TotalBook-Notes'}.pdf`);
    onNotify('Notes PDF Downloaded', 'Your formatted study sheet is ready for revision or printing.');
  };

  const mergeSelectedPdfs = async () => {
    if (mergeFiles.length < 2) {
      onNotify('Add 2+ PDFs', 'Select at least two PDF files to merge.');
      return;
    }
    setBusy(true);
    try {
      const merged = await PDFDocument.create();
      for (const file of mergeFiles) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(out, 'TotalBook-Merged.pdf');
      onNotify('PDFs Merged!', `Combined ${mergeFiles.length} PDF files successfully.`);
    } catch {
      onNotify('Merge Failed', 'One of the files may be password-protected or invalid.');
    } finally {
      setBusy(false);
    }
  };

  const loadSplitPdf = async (file: File | null) => {
    setSplitFile(file);
    setSplitTotalPages(0);
    if (!file) return;
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      setSplitTotalPages(doc.getPageCount());
      setSplitPagesText(`1-${Math.min(2, doc.getPageCount())}`);
    } catch {
      onNotify('Could not read PDF', 'Make sure the PDF is not password-locked.');
    }
  };

  const extractPdfPages = async () => {
    if (!splitFile) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await splitFile.arrayBuffer());
      const maxP = src.getPageCount();
      const wanted = new Set<number>();
      splitPagesText.split(',').forEach((part) => {
        const trimmed = part.trim();
        if (trimmed.includes('-')) {
          const [a, b] = trimmed.split('-').map((n) => parseInt(n.trim(), 10));
          if (!Number.isNaN(a) && !Number.isNaN(b)) {
            for (let i = Math.max(1, a); i <= Math.min(maxP, b); i += 1) wanted.add(i - 1);
          }
        } else {
          const num = parseInt(trimmed, 10);
          if (!Number.isNaN(num) && num >= 1 && num <= maxP) wanted.add(num - 1);
        }
      });

      const indices = Array.from(wanted).sort((a, b) => a - b);
      if (indices.length === 0) {
        onNotify('Invalid range', `Enter page numbers between 1 and ${maxP} (e.g. 1-3, 5).`);
        return;
      }

      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, indices);
      pages.forEach((p) => outDoc.addPage(p));
      downloadBlob(await outDoc.save(), `Extracted-${splitFile.name}`);
      onNotify('Pages Extracted!', `Downloaded ${indices.length} page(s) cleanly.`);
    } catch {
      onNotify('Extract Error', 'Please check your page range and try again.');
    } finally {
      setBusy(false);
    }
  };

  const moveImg = (idx: number, dir: -1 | 1) => {
    setImages((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.pdfTitle}</h1>
        <p className="page-subtitle">{t.pdfSub}</p>
      </div>

      <div className="row" style={{ fontSize: '0.86rem', color: 'var(--brand-text)' }}>
        <ShieldCheck size={17} />
        <span>100% Private & Free — all conversions run locally in your browser. Zero uploads, zero watermarks.</span>
      </div>

      <div className="tabs">
        <button id="pdf-tab-img" className={`tab-btn ${tool === 'img2pdf' ? 'active' : ''}`} onClick={() => setTool('img2pdf')}>
          <ImageIcon size={15} /> Images → PDF
        </button>
        <button id="pdf-tab-txt" className={`tab-btn ${tool === 'txt2pdf' ? 'active' : ''}`} onClick={() => setTool('txt2pdf')}>
          <FileText size={15} /> Notes → PDF
        </button>
        <button id="pdf-tab-merge" className={`tab-btn ${tool === 'merge' ? 'active' : ''}`} onClick={() => setTool('merge')}>
          <Layers size={15} /> Merge PDFs
        </button>
        <button id="pdf-tab-split" className={`tab-btn ${tool === 'split' ? 'active' : ''}`} onClick={() => setTool('split')}>
          <Scissors size={15} /> Extract Pages
        </button>
      </div>

      {tool === 'img2pdf' && (
        <div className="surface stack-md">
          <div className="dropzone" onClick={() => imgInputRef.current?.click()}>
            <Upload size={26} style={{ color: 'var(--brand-text)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>Click to select note photos (JPG / PNG / WebP)</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Combine multiple handwritten pages into one clean PDF
            </div>
            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => handleImagePick(e.target.files)}
            />
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">Output File Name</label>
              <input className="input" value={imgTitle} onChange={(e) => setImgTitle(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Orientation</label>
              <select className="select" value={imgOrientation} onChange={(e) => setImgOrientation(e.target.value as 'p' | 'l')}>
                <option value="p">Portrait (Vertical A4)</option>
                <option value="l">Landscape (Horizontal A4)</option>
              </select>
            </div>
          </div>

          {images.length > 0 && (
            <div className="stack-sm">
              <strong>Selected Pages ({images.length})</strong>
              {images.map((im, idx) => (
                <div key={im.id} className="row-between" style={{ padding: '8px 10px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
                  <div className="row">
                    <img src={im.dataUrl} alt={im.name} style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 6 }} />
                    <span style={{ fontSize: '0.88rem' }}>{idx + 1}. {im.name}</span>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <button className="btn-icon" onClick={() => moveImg(idx, -1)} aria-label="Move up"><ArrowUp size={15} /></button>
                    <button className="btn-icon" onClick={() => moveImg(idx, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
                    <button className="btn-icon" onClick={() => setImages((prev) => prev.filter((x) => x.id !== im.id))} aria-label="Remove"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div>
            <button id="btn-convert-img-pdf" className="btn btn-primary" disabled={images.length === 0 || busy} onClick={convertImagesToPdf}>
              <Download size={16} /> {busy ? 'Converting...' : 'Download PDF'}
            </button>
          </div>
        </div>
      )}

      {tool === 'txt2pdf' && (
        <div className="surface stack-md">
          <div className="grid-3">
            <div>
              <label className="field-label" htmlFor="pdf-note-title">Document Title</label>
              <input id="pdf-note-title" className="input" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="pdf-note-subj">Subject / Header</label>
              <input id="pdf-note-subj" className="input" value={noteSubject} onChange={(e) => setNoteSubject(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="pdf-font-size">Font Size</label>
              <select id="pdf-font-size" className="select" value={noteFontSize} onChange={(e) => setNoteFontSize(Number(e.target.value))}>
                <option value={10}>10 pt (Compact)</option>
                <option value={12}>12 pt (Standard)</option>
                <option value={14}>14 pt (Readable)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="pdf-note-body">Study Notes Text</label>
            <textarea
              id="pdf-note-body"
              className="textarea"
              style={{ minHeight: 190 }}
              placeholder="Paste or type your chapter notes, formulas, or revision points here..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
            />
          </div>

          <div className="row-wrap">
            <button id="btn-export-txt-pdf" className="btn btn-primary" onClick={convertTextToPdf}>
              <Download size={16} /> Export Study Notes PDF
            </button>
            <button
              className="btn btn-secondary"
              onClick={() =>
                setNoteBody(
                  'TotalBook Quick Revision Sheet\n\n1. Ohm’s Law: V = I * R (at constant temperature).\n2. Electrical Power: P = V * I = I^2 * R = V^2 / R.\n3. Article 32: Right to Constitutional Remedies.\n4. CI - SI for 2 years: P * (r / 100)^2.\n5. Python Dictionary Lookup: Average O(1) using hash tables.'
                )
              }
            >
              Insert Sample Notes
            </button>
          </div>
        </div>
      )}

      {tool === 'merge' && (
        <div className="surface stack-md">
          <div className="dropzone" onClick={() => mergeInputRef.current?.click()}>
            <Upload size={26} style={{ color: 'var(--brand-text)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>Select 2 or more PDF files to merge</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Combined in order using pdf-lib right on your device
            </div>
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files) setMergeFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
              }}
            />
          </div>
          {mergeFiles.length > 0 && (
            <div className="stack-sm">
              {mergeFiles.map((f, i) => (
                <div key={f.name + i} className="row-between" style={{ padding: '8px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
                  <span style={{ fontSize: '0.89rem' }}>{i + 1}. {f.name} ({Math.round(f.size / 1024)} KB)</span>
                  <button className="btn-icon" onClick={() => setMergeFiles((prev) => prev.filter((_, idx) => idx !== i))}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div>
            <button className="btn btn-primary" disabled={mergeFiles.length < 2 || busy} onClick={mergeSelectedPdfs}>
              <Download size={16} /> {busy ? 'Merging...' : 'Merge & Download PDF'}
            </button>
          </div>
        </div>
      )}

      {tool === 'split' && (
        <div className="surface stack-md">
          <div className="dropzone" onClick={() => splitInputRef.current?.click()}>
            <Upload size={26} style={{ color: 'var(--brand-text)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>
              {splitFile ? `${splitFile.name} (${splitTotalPages} pages)` : 'Choose a PDF file to extract pages'}
            </div>
            <input
              ref={splitInputRef}
              type="file"
              accept="application/pdf"
              style={{ display: 'none' }}
              onChange={(e) => loadSplitPdf(e.target.files?.[0] || null)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="split-range">Pages to Extract (e.g. 1-3, 5)</label>
            <input
              id="split-range"
              className="input"
              value={splitPagesText}
              onChange={(e) => setSplitPagesText(e.target.value)}
              placeholder="1-3, 5"
            />
          </div>
          <div>
            <button className="btn btn-primary" disabled={!splitFile || busy} onClick={extractPdfPages}>
              <Scissors size={16} /> {busy ? 'Extracting...' : 'Extract & Download PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
