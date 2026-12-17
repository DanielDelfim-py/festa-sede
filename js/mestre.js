// Painel do mestre (celular do Daniel).
import { parametros, no, onValue, set, eliminar, serverTimestamp } from "./banco.js";
import { contarEliminados, proximaOrdem } from "./regras.js";

const { g } = parametros();
const $ = (id) => document.getElementById(id);
let placar = {};
let fase = "espera";

const NOMES_FASE = { espera: "⏳ Espera", baus: "🎁 Baús", jornada: "📺 Jornada" };

function erro(e) {
  $("erro").textContent = "Erro: " + (e?.message || e);
}

function render() {
  const slots = Object.keys(placar).sort();
  const total = slots.length;
  const eliminados = contarEliminados(placar);
  const online = slots.filter((s) => placar[s].online).length;
  const restantes = slots.filter((s) => !placar[s].eliminado);

  $("fase").textContent = "Fase: " + (NOMES_FASE[fase] || fase);
  $("online").textContent = `Online: ${online}/${total}`;
  $("restam").textContent = `Restam: ${total - eliminados}`;
  $("comecar").disabled = fase !== "espera";
  $("jornada").disabled = fase === "jornada";

  const lista = $("lista");
  lista.replaceChildren();
  const ordenados = slots.sort((a, b) => {
    const pa = placar[a], pb = placar[b];
    return Number(pa.eliminado) - Number(pb.eliminado) || (pa.ordem || 0) - (pb.ordem || 0) || pa.nome.localeCompare(pb.nome);
  });
  for (const s of ordenados) {
    const j = placar[s];
    const linha = document.createElement("div");
    linha.className = "linha" + (j.eliminado ? " fora" : "");
    const status = document.createElement("span");
    status.textContent = j.online ? "🟢" : "⚪";
    const nome = document.createElement("span");
    nome.className = "nome";
    nome.textContent = j.nome;
    const info = document.createElement("span");
    info.className = "info";
    info.textContent = j.eliminado ? `💀 ${j.ordem}º` : `baús ${j.baus || 0}/3`;
    linha.append(status, nome, info);
    if (!j.eliminado && restantes.length > 1 && fase === "baus") {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = "Forçar GAME OVER";
      b.onclick = () => {
        if (confirm(`Forçar GAME OVER para ${j.nome}?`)) eliminar(g, s, proximaOrdem).catch(erro);
      };
      linha.appendChild(b);
    }
    lista.appendChild(linha);
  }
}

$("comecar").onclick = () => {
  if (confirm("Liberar os baús para todo mundo agora?")) {
    set(no("g", g, "estado"), { fase: "baus", em: serverTimestamp() }).catch(erro);
  }
};

$("jornada").onclick = () => {
  if (confirm("Pular direto para a jornada na TV?")) {
    set(no("g", g, "estado"), { fase: "jornada", em: serverTimestamp() }).catch(erro);
  }
};

$("reiniciar").onclick = async () => {
  if (prompt('Isso zera o jogo. Digite REINICIAR para confirmar:') !== "REINICIAR") return;
  const novo = {};
  for (const [s, j] of Object.entries(placar)) {
    novo[s] = { nome: j.nome, online: !!j.online, baus: 0, eliminado: false, ordem: 0 };
  }
  try {
    await set(no("g", g, "placar"), novo);
    await set(no("g", g, "estado"), { fase: "espera", em: serverTimestamp() });
  } catch (e) {
    erro(e);
  }
};

if (!g) {
  erro("link sem o código do jogo");
} else {
  onValue(no("g", g, "estado"), (snap) => {
    fase = snap.val()?.fase || "espera";
    render();
  }, erro);
  onValue(no("g", g, "placar"), (snap) => {
    placar = snap.val() || {};
    render();
  }, erro);
}
