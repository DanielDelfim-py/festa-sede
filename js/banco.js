// Inicialização do Firebase e helpers.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  onValue,
  get,
  set,
  update,
  runTransaction,
  onDisconnect,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { FIREBASE } from "./config.js";

export { ref, onValue, get, set, update, runTransaction, onDisconnect, serverTimestamp };

export function parametros() {
  const q = new URLSearchParams(location.search);
  return { g: q.get("g"), p: q.get("p"), j: q.get("j") };
}

let db = null;
export function iniciar() {
  if (!db) db = getDatabase(initializeApp(FIREBASE));
  return db;
}

export function caminho(...partes) {
  return partes.join("/");
}

export function no(...partes) {
  return ref(iniciar(), caminho(...partes));
}

// Elimina um jogador de forma atômica (sem ordem repetida, sem eliminar duas vezes).
export function eliminar(g, slot, proximaOrdem) {
  return runTransaction(no("g", g, "placar"), (placar) => {
    if (!placar || !placar[slot] || placar[slot].eliminado) return placar;
    placar[slot].eliminado = true;
    placar[slot].ordem = proximaOrdem(placar);
    return placar;
  });
}
