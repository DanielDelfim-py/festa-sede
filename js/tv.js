// TV: ativação do som → espera → placar ao vivo → vitória → jornada.
import { parametros, no, onValue, get, set, serverTimestamp } from "./banco.js";
import { contarEliminados, deveIniciarJornada } from "./regras.js";
import { comLimite, comRetentativa } from "./util.js";
import { decifrar } from "./codigo.js";
import { PACOTE } from "./codigo-tv.js";
import * as som from "./som.js";
import { confete } from "./efeitos.js";
import { iniciarJornada } from "./jornada.js";

const { g, j } = parametros();
const $ = (id) => document.getElementById(id);
const TELAS = ["ativar", "espera", "baus", "vitoria"];
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

let placar = {};
let fase = "espera";
let ativada = false;
let jornadaIniciada = false;
let eliminadosVistos = null;
let resolverDados;
const dadosJornada = new Promise((r) => (resolverDados = r));

function mostrar(tela) {
  for (const t of TELAS) $(t).classList.toggle("escondido", t !== tela);
  if (tela !== "baus") $("ultimo").classList.add("escondido");
}

function preencherGrade(grade, caiuAgora) {
  const slots = Object.keys(placar).sort();
  grade.innerHTML = "";
  for (const s of slots) {
    const p = placar[s];
    const card = document.createElement("div");
    card.className = "card" + (p.online ? " on" : "") + (p.eliminado ? " fora" : "");
    if (caiuAgora.has(s)) card.classList.add("caiu");
    card.textContent = p.nome;
    grade.appendChild(card);
  }
}

// I2: se o celular da vencedora não gravar a fase "jornada", a TV grava
// sozinha depois de alguns segundos de suspense (re-checando antes).
let disparoAgendado = false;
function vigiarFinal() {
  if (disparoAgendado || !deveIniciarJornada(placar, fase)) return;
  disparoAgendado = true;
  setTimeout(() => {
    disparoAgendado = false;
    if (deveIniciarJornada(placar, fase)) {
      set(no("g", g, "estado"), { fase: "jornada", em: serverTimestamp() });
    }
  }, 3000);
}

async function comecarJornada() {
  if (jornadaIniciada) return;
  jornadaIniciada = true;
  const dados = await dadosJornada;
  mostrar("vitoria");
  $("vitoria-nome").textContent = dados.nome + "!";
  som.tocar("fanfarra");
  confete(150);
  await esperar(5000);
  for (const t of TELAS) $(t).classList.add("escondido");
  $("ultimo").classList.add("escondido");
  iniciarJornada(document.body, dados);
}

function render() {
  if (!ativada || jornadaIniciada) return;
  if (fase === "jornada") return void comecarJornada();

  const eliminadosAgora = new Set(Object.keys(placar).filter((s) => placar[s].eliminado));
  const caiuAgora = new Set(
    eliminadosVistos ? [...eliminadosAgora].filter((s) => !eliminadosVistos.has(s)) : [],
  );
  eliminadosVistos = eliminadosAgora;

  if (fase === "espera") {
    mostrar("espera");
    preencherGrade($("espera").querySelector(".grade"), new Set());
    return;
  }

  mostrar("baus");
  if (caiuAgora.size) som.tocar("eliminado");
  preencherGrade($("baus").querySelector(".grade"), caiuAgora);
  const total = Object.keys(placar).length;
  const restam = total - contarEliminados(placar);
  $("restam").textContent = restam === 1 ? "Resta 1!" : `Restam ${restam}`;
  const ultimo = $("ultimo");
  if (restam === 1) {
    const slot = Object.keys(placar).find((s) => !placar[s].eliminado);
    $("ultimo-nome").textContent = placar[slot].nome;
    if (ultimo.classList.contains("escondido")) som.tocar("susto");
    ultimo.classList.remove("escondido");
  } else {
    ultimo.classList.add("escondido");
  }
}

async function carregarJornada() {
  try {
    const dados = await comRetentativa(
      async () => {
        const d = (await get(no("j", j, "jornada"))).val();
        if (!d) throw new Error("jornada vazia");
        return d;
      },
      {
        max: 20,
        aoFalhar: (e, n) => {
          $("carregando").textContent = `⏳ tentando carregar a jornada de novo (${n})…`;
        },
      },
    );
    const urls = [].concat(...Object.values(dados.fotos || {}));
    await Promise.all(
      urls.map((u) => {
        const img = new Image();
        img.src = u;
        return comLimite(img.decode().catch(() => null), 15000);
      }),
    );
    $("carregando").textContent = `✔ ${urls.length} fotos prontas`;
    setTimeout(() => $("carregando").classList.add("escondido"), 4000);
    resolverDados(dados);
  } catch (e) {
    $("carregando").textContent = "⚠ não consegui carregar a jornada: " + e.message;
  }
}

async function ativar() {
  if (ativada) return;
  ativada = true;
  await som.ativar();
  render();
}

// Endereço curto (…/festa-sede/tv): pede o código e abre o link completo.
function pedirCodigo() {
  const campo = $("codigo");
  const aviso = $("ativar").querySelector(".sub");
  aviso.textContent = "Digite o código de 6 números";
  $("carregando").classList.add("escondido");
  campo.classList.remove("escondido");
  campo.focus();
  let ocupado = false;
  async function tentar() {
    const codigo = campo.value.replace(/\D/g, "");
    if (ocupado || codigo.length !== 6) return;
    ocupado = true;
    aviso.textContent = "Conferindo…";
    try {
      const r = await decifrar(PACOTE, codigo);
      if (r) {
        location.replace("tv.html?g=" + encodeURIComponent(r.g) + "&j=" + encodeURIComponent(r.j));
        return;
      }
      aviso.textContent = "Código errado. Tente de novo.";
      campo.value = "";
    } catch (e) {
      aviso.textContent = "Não consegui conferir o código: " + e.message;
    }
    ocupado = false;
  }
  campo.addEventListener("input", tentar);
  campo.addEventListener("keydown", (e) => {
    if (e.key === "Enter") tentar();
  });
  $("ok").addEventListener("click", tentar);
}

if (!g || !j) {
  pedirCodigo();
} else {
  $("ok").addEventListener("click", ativar);
  window.addEventListener("keydown", (e) => {
    if (!ativada && (e.key === "Enter" || e.key === " ")) ativar();
  });
  $("ok").focus();
  carregarJornada();
  onValue(no("g", g, "estado"), (snap) => {
    fase = (snap.val() || {}).fase || "espera";
    render();
    vigiarFinal();
  });
  onValue(no("g", g, "placar"), (snap) => {
    placar = snap.val() || {};
    render();
    vigiarFinal();
  });
}
