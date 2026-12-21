import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Download, Eye, FileText, FolderOpen, Loader2, Pencil, ScanLine, ShieldCheck, Trash2, X } from 'lucide-react';
import { downloadBlob, sanitizeFileName } from '../utils/fileHelpers'; function dataUrlToBlob(dataUrl: string): Blob { const [header, base64] = dataUrl.split(','); const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg'; const binary = atob(base64 || ''); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i); return new Blob([bytes], { type: mime }); }
import { buildPdfBlob, deleteDocument, listDocuments, renameDocument, type SavedDocument } from '../utils/savedDocuments';

interface Props {
  onBack: () => void;
  onOpenScanner: () => void;
  onOpenPdfMaker: () => void;
}

function formatDate(value: number): string {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export default function SavedDocumentsTool({ onBack, onOpenScanner, onOpenPdfMaker }: Props) {
  const [documents, setDocuments] = useState<SavedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<SavedDocument | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setDocuments(await listDocuments());
    } catch {
      setError('Saved documents could not be opened in this browser. Your downloaded files are not affected.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const downloadPdf = async (doc: SavedDocument) => {
    setDownloadingId(doc.id);
    setError('');
    try {
      const blob = await buildPdfBlob(doc.pages);
      downloadBlob(blob, `${sanitizeFileName(doc.name, 'Scanly-PDF')}.pdf`);
    } catch {
      setError('That PDF could not be prepared. Please open the document and try once more.');
    } finally {
      setDownloadingId(null);
    }
  };

  const downloadJpg = (doc: SavedDocument, page: string, index: number) => {
    const suffix = doc.pageCount > 1 ? `-page-${index + 1}` : '';
    downloadBlob(dataUrlToBlob(page), `${sanitizeFileName(doc.name, 'Scanly-document')}${suffix}.jpg`);
  };

  const saveRename = async (doc: SavedDocument) => {
    try {
      const updated = await renameDocument(doc, draftName);
      setDocuments((current) => current.map((item) => item.id === doc.id ? updated : item));
      setPreview((current) => current?.id === doc.id ? updated : current);
      setEditingId(null);
    } catch {
      setError('The new name could not be saved on this device.');
    }
  };

  const remove = async (doc: SavedDocument) => {
    try {
      await deleteDocument(doc.id);
      setDocuments((current) => current.filter((item) => item.id !== doc.id));
      setConfirmDeleteId(null);
      if (preview?.id === doc.id) setPreview(null);
    } catch {
      setError('That document could not be deleted. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5 sm:px-6">
        <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 p-6 text-white shadow-xl sm:p-8">
          <div className="flex items-start gap-4">
            <span className="rounded-2xl bg-white/15 p-3"><FolderOpen className="h-8 w-8" /></span>
            <div>
              <h1 className="text-3xl font-black tracking-tight">My Documents</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">Scans and PDFs you make in Scanly stay here, ready to open or download whenever you need them.</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-3 rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-950 ring-1 ring-emerald-200">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <p><strong>Saved on this device only.</strong> Your documents are not uploaded to a server, and no sign-up is needed. Clearing this browser's site data will remove them, so download anything important.</p>
        </div>

        {error && <div role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">{error}</div>}

        {loading ? (
          <div className="mt-8 flex items-center justify-center gap-2 rounded-[2rem] bg-white p-10 text-sm font-semibold text-slate-600 ring-1 ring-slate-200"><Loader2 className="h-5 w-5 animate-spin" /> Opening your saved documents…</div>
        ) : documents.length === 0 ? (
          <section className="mt-6 rounded-[2rem] bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-8">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100 text-slate-600"><FolderOpen className="h-8 w-8" /></span>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">Nothing saved yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Scan a document or turn images into a PDF, and it will appear here on this device.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={onOpenScanner} className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 font-bold text-white"><ScanLine className="h-5 w-5" /> Scan a document</button>
              <button type="button" onClick={onOpenPdfMaker} className="flex items-center justify-center gap-2 rounded-2xl bg-violet-700 px-5 py-3.5 font-bold text-white"><FileText className="h-5 w-5" /> Make a PDF</button>
            </div>
          </section>
        ) : (
          <section className="mt-6 space-y-4" aria-label="Saved documents">
            {documents.map((doc) => (
              <article key={doc.id} className="rounded-[2rem] bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
                <div className="flex gap-4">
                  <button type="button" onClick={() => setPreview(doc)} className="h-28 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200" aria-label={`Open ${doc.name}`}>
                    <img src={doc.thumbnail} alt="" className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    {editingId === doc.id ? (
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wide text-slate-500" htmlFor={`rename-${doc.id}`}>Document name</label>
                        <input id={`rename-${doc.id}`} value={draftName} onChange={(event) => setDraftName(event.target.value)} className="mt-1 w-full rounded-xl bg-slate-50 px-3 py-2.5 font-semibold text-slate-900 ring-1 ring-slate-300 outline-none focus:ring-2 focus:ring-emerald-500" />
                        <div className="mt-2 flex gap-2">
                          <button type="button" onClick={() => void saveRename(doc)} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">Save name</button>
                          <button type="button" onClick={() => setEditingId(null)} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h2 className="truncate text-base font-extrabold text-slate-900">{doc.name}</h2>
                        <p className="mt-1 text-sm text-slate-500">{formatDate(doc.createdAt)} · {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} · {doc.source === 'scan' ? 'Scan' : 'PDF Maker'}</p>
                      </>
                    )}
                  </div>
                </div>
                {confirmDeleteId === doc.id ? (
                  <div className="mt-4 rounded-2xl bg-red-50 p-4 ring-1 ring-red-200">
                    <p className="text-sm font-semibold text-red-900">Delete “{doc.name}” from this device?</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => void remove(doc)} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white">Delete</button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-200">Keep it</button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    <button type="button" onClick={() => setPreview(doc)} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-2 py-3 text-xs font-bold text-slate-800 sm:text-sm"><Eye className="h-4 w-4" /> Open</button>
                    <button type="button" disabled={downloadingId === doc.id} onClick={() => void downloadPdf(doc)} className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2 py-3 text-xs font-bold text-white disabled:opacity-50 sm:text-sm">{downloadingId === doc.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download</button>
                    <button type="button" onClick={() => { setEditingId(doc.id); setDraftName(doc.name); }} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-2 py-3 text-xs font-bold text-slate-800 sm:text-sm"><Pencil className="h-4 w-4" /> Rename</button>
                    <button type="button" onClick={() => setConfirmDeleteId(doc.id)} className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 px-2 py-3 text-xs font-bold text-red-700 sm:text-sm"><Trash2 className="h-4 w-4" /> Delete</button>
                  </div>
                )}
              </article>
            ))}
          </section>
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-label={preview.name}>
          <div className="mx-auto w-full max-w-2xl rounded-[2rem] bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="truncate text-xl font-extrabold text-slate-900">{preview.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{formatDate(preview.createdAt)} · {preview.pageCount} {preview.pageCount === 1 ? 'page' : 'pages'}</p>
              </div>
              <button type="button" aria-label="Close preview" onClick={() => setPreview(null)} className="rounded-full bg-slate-100 p-2 text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <button type="button" disabled={downloadingId === preview.id} onClick={() => void downloadPdf(preview)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-4 font-extrabold text-white disabled:opacity-50">
              {downloadingId === preview.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />} Download PDF
            </button>
            <div className="mt-5 space-y-5">
              {preview.pages.map((page, index) => (
                <figure key={`${preview.id}-${index}`} className="overflow-hidden rounded-3xl bg-slate-50 ring-1 ring-slate-200">
                  <img src={page} alt={`${preview.name}, page ${index + 1}`} className="w-full bg-white object-contain" />
                  <figcaption className="flex items-center justify-between gap-3 p-3">
                    <span className="text-sm font-bold text-slate-700">Page {index + 1}</span>
                    <button type="button" onClick={() => downloadJpg(preview, page, index)} className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-800 ring-1 ring-slate-200"><Download className="h-4 w-4" /> JPG</button>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
