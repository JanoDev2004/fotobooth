const DB_NAME = 'fotobooth_draft_db';
const DB_VERSION = 1;
const STORE_NAME = 'drafts';
const DRAFT_KEY = 'active_session';
const TAB_SESSION_KEY = 'fotobooth_active_tab_session';

/**
 * Returns a tab-scoped session ID stored in sessionStorage.
 * Preserved across F5/Ctrl+R page refreshes, and automatically cleared when the tab/browser closes.
 */
function getTabSessionId() {
  try {
    let id = sessionStorage.getItem(TAB_SESSION_KEY);
    if (!id) {
      id = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(TAB_SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'tab-fallback';
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

async function readRecord() {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DRAFT_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    return null;
  }
}

async function writeRecord(patch) {
  try {
    const tabSessionId = getTabSessionId();
    const existing = (await readRecord()) || {};
    const base = existing.tabSessionId === tabSessionId ? existing : {};
    const next = { ...base, ...patch, tabSessionId, updatedAt: Date.now() };
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(next, DRAFT_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Gracefully ignore storage quota / privacy mode errors
  }
}

/**
 * Loads persisted captured photos and editor customizations for the current tab session.
 * If the website was previously closed (new sessionStorage tabSessionId), deletes stale photos.
 */
export async function loadBoothDraft() {
  const tabSessionId = getTabSessionId();
  const record = await readRecord();

  if (!record || record.tabSessionId !== tabSessionId) {
    if (record) {
      await clearBoothDraft();
    }
    return {
      capturedPhotos: [],
      editorDraft: null
    };
  }

  return {
    capturedPhotos: Array.isArray(record.capturedPhotos) ? record.capturedPhotos : [],
    editorDraft: record.editorDraft || null
  };
}

/** Persists the current captured photos array for this tab session. */
export function saveCapturedPhotosDraft(capturedPhotos) {
  return writeRecord({ capturedPhotos: Array.isArray(capturedPhotos) ? capturedPhotos : [] });
}

/** Persists the current PhotoStripEditor customization state for this tab session. */
export function saveEditorDraft(editorDraft) {
  return writeRecord({ editorDraft: editorDraft || null });
}

/** Clears both captured photos and editor customizations from IndexedDB. */
export async function clearBoothDraft() {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(DRAFT_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore cleanup errors
  }
}
