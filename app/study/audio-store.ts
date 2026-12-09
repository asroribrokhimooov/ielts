type Clip = { id: string; blob: Blob };

function openAudioStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("edvex-audio", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("clips", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function useAudioStore<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openAudioStore();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("clips", mode);
      const request = operation(transaction.objectStore("clips"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function storeClip(sessionId: string, id: string, blob: Blob) {
  await useAudioStore("readwrite", (store) => store.put({ id: `${sessionId}/${id}`, blob }));
}

export async function loadClips(sessionId: string) {
  const prefix = `${sessionId}/`;
  const clips = await useAudioStore<Clip[]>("readonly", (store) =>
    store.getAll(IDBKeyRange.bound(prefix, `${prefix}\uffff`)));
  return clips.map((clip) => ({ id: clip.id.slice(prefix.length), blob: clip.blob }));
}

export async function removeClips(sessionId: string) {
  const prefix = `${sessionId}/`;
  await useAudioStore("readwrite", (store) => store.delete(IDBKeyRange.bound(prefix, `${prefix}\uffff`)));
}
