// IndexedDB can structured-clone a non-extractable CryptoKey without storing
// the password or exporting raw key bytes. Scoped to this site's browser profile.
const databaseName = `my-study-device:${new URL('../', import.meta.url).pathname}`;
const storeName = 'keys';

export function deviceKey(action, value) {
  return new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(new Error('기기 저장소를 열 수 없습니다.')); };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => db.close();
      try {
        const transaction = db.transaction(storeName, action === 'get' ? 'readonly' : 'readwrite');
        const store = transaction.objectStore(storeName);
        const operation = action === 'get' ? store.get('unlock') :
          action === 'put' ? store.put(value, 'unlock') : store.delete('unlock');
        transaction.oncomplete = () => { db.close(); resolve(operation.result); };
        transaction.onabort = () => { db.close(); reject(transaction.error); };
        transaction.onerror = () => { db.close(); reject(transaction.error); };
      } catch (error) { db.close(); reject(error); }
    };
  });
}
