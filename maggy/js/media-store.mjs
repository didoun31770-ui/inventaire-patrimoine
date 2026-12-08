/* Stockage binaire : module autonome, non activé dans l'application. */
export function openMediaStore(name = 'inventaire-maggy-media-test') {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('media', {keyPath:'id'});
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
export function writeMedia(db, records) {
  for (const record of records) {
    if (typeof record.id !== 'string' || !record.id || !(record.blob instanceof Blob)) throw new TypeError('Media invalide');
  }
  return new Promise((resolve,reject) => {
    const tx = db.transaction('media','readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Transaction annulée'));
    try { for (const record of records) tx.objectStore('media').put(record); }
    catch (error) { tx.abort(); reject(error); }
  });
}
export function readMedia(db,id) {
  return new Promise((resolve,reject) => {
    const req = db.transaction('media','readonly').objectStore('media').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
export async function mediaDigest(blob) {
  const bytes = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
