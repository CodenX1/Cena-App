// ─────────────────────────────────────────────────────────────
//  CONFIGURACIÓN: pegá aquí los datos de tu proyecto de Firebase
//  (Consola de Firebase → ⚙ Configuración del proyecto → Tus apps → Web)
// ─────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "PEGAR_AQUI",
  authDomain: "PEGAR_AQUI.firebaseapp.com",
  projectId: "PEGAR_AQUI",
  storageBucket: "PEGAR_AQUI.appspot.com",
  messagingSenderId: "PEGAR_AQUI",
  appId: "PEGAR_AQUI"
};
// ─────────────────────────────────────────────────────────────

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, collection, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fs = getFirestore(app);

// Cada persona entra de forma anónima: Firebase le da un id que el teléfono recuerda.
const ready = new Promise((resolve) => {
  onAuthStateChanged(auth, async (u) => {
    if (u) { resolve(u); return; }
    try { await signInAnonymously(auth); } catch (e) { console.error("Auth:", e); resolve(null); }
  });
});

const wrap = (s) => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata });

// El menú vive en menu.json (se edita y se vuelve a publicar con firebase deploy).
let menuCache = null;
const menuDoc = {
  onSnapshot(cb, err) {
    (menuCache ? Promise.resolve(menuCache) : fetch("menu.json", { cache: "no-cache" }).then(r => r.json()).then(j => (menuCache = j)))
      .then(j => cb({ exists: true, data: () => j, metadata: { fromCache: false } }))
      .catch(e => err && err(e));
    return () => {};
  },
  set: async () => { throw new Error("El menú se edita en menu.json"); }
};

const dbApi = {
  doc(path) {
    if (path === "menu/evento") return menuDoc;
    const r = doc(fs, ...path.split("/"));
    return {
      onSnapshot: (cb, err) => onSnapshot(r, s => cb(wrap(s)), err),
      set: (data) => setDoc(r, data)
    };
  },
  collection(path) {
    const r = collection(fs, ...path.split("/"));
    return {
      onSnapshot: (cb, err) => onSnapshot(r, s => cb({ docs: s.docs.map(wrap), metadata: s.metadata }), err)
    };
  }
};

window.__fbResolve(async (name) => {
  const u = await ready;
  if (!u) return null;
  if (name === "db") return dbApi;
  // El acceso de organizador es con el PIN (tocando el plato), no con la cuenta.
  if (name === "user") return { id: async () => u.uid, isOwner: async () => false, canEdit: async () => false };
  return null;
});

// Web app instalable: registra el service worker.
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
