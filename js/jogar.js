// Tela do jogador: espera → 3 baús → GAME OVER (ou VITÓRIA para a vencedora).
import {
  parametros,
  no,
  onValue,
  get,
  set,
  onDisconnect,
  eliminar,
  serverTimestamp,
} from "./banco.js";
import { resultadoBau, retomarTela, proximaOrdem, prontoParaJogar, TOTAL_BAUS } from "./regras.js";
import * as som from "./som.js";
import { bonequinha } from "./personagem.js";
import { confete } from "./efeitos.js";

const TELAS = ["carregando", "invalido", "espera", "baus", "aguardando", "gameover", "vitoria"];
const { g, p } = parametros();
const estado = { registro: null, placar: {}, temEstado: false, fase: "espera", animando: false, tela: null, ultimoTexto: "" };

const $ = (id) => document.getElementById(id);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function mostrar(tela) {
  for (const t of TELAS) $(t).classList.toggle("escondido", t !== tela);
}

function meuSlot() {
  return estado.placar[estado.registro.slot] || { baus: 0, eliminado: false };
}

async function despertar() {
  await som.ativar();
  try {
    await navigator.wakeLock?.request("screen");
  } catch {
    /* sem wake lock: tudo bem */
  }
}

function renderBaus() {
  const abertos = meuSlot().baus || 0;
  document.querySelectorAll("#baus .bau").forEach((b) => {
    const i = Number(b.dataset.i);
    b.classList.toggle("bau--aberto", i < abertos);
    b.classList.toggle("bau--proximo", i === abertos && !estado.animando);
    b.disabled = i !== abertos || estado.animando;
    if (i < abertos) b.textContent = i === 0 ? "💨" : "✨";
  });
  if (estado.ultimoTexto) $("resultado").textContent = estado.ultimoTexto;
}

function render() {
  if (!estado.registro || estado.animando) return;
  if (!prontoParaJogar(estado.temEstado, estado.placar, estado.registro.slot)) return;
  const tela = retomarTela(estado.registro, meuSlot(), estado.fase, estado.placar);
  const anterior = estado.tela;
  estado.tela = tela;
  mostrar(tela);
  if (tela === "baus") renderBaus();
  if (tela === anterior) return;
  if (tela === "gameover") {
    $("mensagem").textContent = estado.registro.mensagem;
    if (anterior) som.tocar("gameover");
  }
  if (tela === "vitoria") {
    som.tocar("vitoria");
    confete(120);
    if (estado.fase !== "jornada") {
      set(no("g", g, "estado"), { fase: "jornada", em: serverTimestamp() });
    }
  }
}

async function abrirBau(i) {
  if (!prontoParaJogar(estado.temEstado, estado.placar, estado.registro.slot)) return;
  if (estado.animando || i !== (meuSlot().baus || 0) || i >= TOTAL_BAUS) return;
  estado.animando = true;
  const botao = document.querySelector(`#baus .bau[data-i="${i}"]`);
  document.querySelectorAll("#baus .bau").forEach((b) => (b.disabled = true));
  botao.classList.remove("bau--proximo");
  botao.classList.add("bau--tremendo");
  $("resultado").textContent = "…";
  som.tocar("bau");
  await esperar(1500);
  botao.classList.remove("bau--tremendo");

  const r = resultadoBau(estado.registro, i, estado.placar);
  const slot = estado.registro.slot;
  if (r.tipo === "susto" || r.tipo === "premio") {
    som.tocar(r.tipo);
    estado.ultimoTexto = r.texto;
    await set(no("g", g, "placar", slot, "baus"), i + 1);
  } else if (r.tipo === "gameover") {
    await eliminar(g, slot, proximaOrdem);
    await set(no("g", g, "placar", slot, "baus"), TOTAL_BAUS);
  } else {
    await set(no("g", g, "placar", slot, "baus"), TOTAL_BAUS);
  }
  estado.animando = false;
  render();
}

async function iniciar() {
  if (!g || !p) return mostrar("invalido");
  let registro = null;
  try {
    registro = (await get(no("g", g, "jogadores", p))).val();
  } catch {
    registro = null;
  }
  if (!registro || !registro.slot) return mostrar("invalido");
  estado.registro = registro;

  document.querySelectorAll(".nome").forEach((e) => (e.textContent = registro.nome));
  for (const id of ["espera", "vitoria"]) {
    const boneca = bonequinha({ tamanho: 150, acessorio: id === "vitoria" ? "coroa" : null });
    $(id).querySelector(".boneca").appendChild(boneca);
  }

  document.addEventListener("pointerdown", despertar);
  document.querySelectorAll("#baus .bau").forEach((b) =>
    b.addEventListener("click", () => abrirBau(Number(b.dataset.i))),
  );

  // Presença: aparece "online" na TV enquanto a página estiver aberta.
  // Se alguém reiniciar o placar, a presença é restaurada no próximo evento.
  const online = no("g", g, "placar", registro.slot, "online");
  let conectado = false;
  onValue(no(".info/connected"), (snap) => {
    conectado = snap.val() === true;
    if (!conectado) return;
    onDisconnect(online).set(false);
    set(online, true);
  });

  onValue(no("g", g, "estado"), (snap) => {
    estado.temEstado = true;
    estado.fase = (snap.val() || {}).fase || "espera";
    if (estado.fase === "espera") estado.ultimoTexto = "";
    render();
  });
  onValue(no("g", g, "placar"), (snap) => {
    estado.placar = snap.val() || {};
    if (conectado && estado.placar[registro.slot] && !estado.placar[registro.slot].online) {
      set(online, true);
    }
    render();
  });
}

iniciar();
