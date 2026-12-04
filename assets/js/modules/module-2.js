// module-2.js - IndexedDB Wrapper
// ==============================
// Base de données IndexedDB pour la persistance des chats, agents, mémoires, settings

const createDB = (name = "VOANH_AI_DB", version = 3) => {
  return {
    name,
    version,

    // Ouvre la base et crée les object stores si nécessaire
    open: () =>
      new Promise((res, rej) => {
        const req = indexedDB.open(name, version);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          const stores = ["chats", "agents", "settings", "global_memory"];
          stores.forEach((s) => {
            if (!db.objectStoreNames.contains(s)) {
              db.createObjectStore(s, { keyPath: "id" });
            }
          });
        };
        req.onsuccess = (e) => {
          res(e.target.result);
        };
        req.onerror = (e) => rej(e.target.error);
      }),

    // Insère des données dans un store
    put: (store, data) =>
      new Promise((res, rej) => {
        try {
          const tx = db.conn.transaction(store, "readwrite");
          const r = tx.objectStore(store).put(data);
          r.onsuccess = () => res();
          r.onerror = (e) => rej(e.target.error);
        } catch (e) { rej(e); }
      }),

    // Récupère une entrée par ID
    get: (store, id) =>
      new Promise((res, rej) => {
        try {
          const tx = db.conn.transaction(store, "readonly");
          const r = tx.objectStore(store).get(id);
          r.onsuccess = () => res(r.result);
          r.onerror = (e) => rej(e.target.error);
        } catch (e) { rej(e); }
      }),

    // Récupère toutes les entrées d'un store
    getAll: (store) =>
      new Promise((res, rej) => {
        try {
          const tx = db.conn.transaction(store, "readonly");
          const r = tx.objectStore(store).getAll();
          r.onsuccess = () => res(r.result);
          r.onerror = (e) => rej(e.target.error);
        } catch (e) { rej(e); }
      }),

    // Supprime une entrée par ID
    delete: (store, id) =>
      new Promise((res, rej) => {
        try {
          const tx = db.conn.transaction(store, "readwrite");
          const r = tx.objectStore(store).delete(id);
          r.onsuccess = () => res();
          r.onerror = (e) => rej(e.target.error);
        } catch (e) { rej(e); }
      })
  };
};

// Export
window.createDB = createDB;