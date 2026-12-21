import { jsPDF } from 'jspdf';

export interface SavedDocument {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  pageCount: number;
  thumbnail: string;
  pages: string[];
  source: 'scan' | 'pdf-maker';
}

const DB_NAME = 'scanly-saved-documents';
const STORE = 'documents';

export function newDocumentId(): string {
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('This browser does not support saving documents inside the app.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Saved documents could not be opened.'));
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function makeThumbnail(src: string): Promise<string> {
  try {
    const img = await loadImage(src);
    const scale = Math.min(1, 320 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return src;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  } catch {
    return src;
  }
}

export async function saveDocument(input: {
  id?: string;
  name: string;
  pages: string[];
  source: 'scan' | 'pdf-maker';
  createdAt?: number;
}): Promise<SavedDocument> {
  if (!input.pages.length) throw new Error('Add at least one page before saving.');
  const now = Date.now();
  const doc: SavedDocument = {
    id: input.id || newDocumentId(),
    name: input.name.trim() || 'Scanly document',
    createdAt: input.createdAt || now,
    updatedAt: now,
    pageCount: input.pages.length,
    thumbnail: await makeThumbnail(input.pages[0]),
    pages: input.pages,
    source: input.source,
  };
  try {
    await run('readwrite', (store) => store.put(doc));
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    if (name === 'QuotaExceededError') {
      throw new Error('This device does not have enough space to save this document inside Scanly. Download the PDF now, then delete an older saved document and try again.');
    }
    throw new Error('This document could not be saved inside Scanly. Please download the PDF so you keep a copy.');
  }
  return doc;
}

export async function listDocuments(): Promise<SavedDocument[]> {
  const docs = await run<SavedDocument[]>('readonly', (store) => store.getAll() as IDBRequest<SavedDocument[]>);
  return docs.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteDocument(id: string): Promise<void> {
  await run('readwrite', (store) => store.delete(id));
}

export async function renameDocument(doc: SavedDocument, name: string): Promise<SavedDocument> {
  const updated = { ...doc, name: name.trim() || doc.name, updatedAt: Date.now() };
  await run('readwrite', (store) => store.put(updated));
  return updated;
}

export async function buildPdfBlob(pages: string[]): Promise<Blob> {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  for (let i = 0; i < pages.length; i += 1) {
    const img = await loadImage(pages[i]);
    const pageW = 210;
    const pageH = 297;
    const margin = 8;
    const scale = Math.min((pageW - margin * 2) / img.naturalWidth, (pageH - margin * 2) / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    if (i > 0) pdf.addPage();
    pdf.addImage(pages[i], 'JPEG', (pageW - w) / 2, (pageH - h) / 2, w, h);
  }
  return pdf.output('blob');
}
