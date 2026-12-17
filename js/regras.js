// Lógica pura do jogo (sem Firebase).

export const TOTAL_BAUS = 3;
export const TOTAL_JOGADORES = 12;
export const RODAPE = "Prêmio de consolação: retire com o Daniel 🎁";

export const SUSTOS = [
  "😱 BUUU! Quase… mas sobreviveu. Por enquanto.",
  "💨 Ufa! O baú estava vazio. Respira e segue.",
  "🫣 Um barulho estranho… e nada aconteceu. Ainda.",
  "🕸️ Só teia de aranha aqui dentro. Próximo!",
];

export const PREMIOS = [
  "✨ Uma estrelinha! Ela não serve pra nada, mas é bonita.",
  "🍀 Um trevo de quatro folhas! Será que vai dar sorte?",
  "🍬 Uma balinha imaginária! Sabor: esperança.",
  "💎 Um diamante! …de plástico. Mas vale a intenção.",
];

function indiceDoSlot(slot) {
  return Number(String(slot).replace(/\D/g, "")) || 0;
}

export function contarEliminados(placar) {
  return Object.values(placar || {}).filter((s) => s && s.eliminado).length;
}

export function outrosTodosEliminados(placar, slotVencedor) {
  const outros = Object.entries(placar || {}).filter(([slot]) => slot !== slotVencedor);
  return outros.length > 0 && outros.every(([, s]) => s.eliminado);
}

export function proximaOrdem(placar) {
  const ordens = Object.values(placar || {}).map((s) => s.ordem || 0);
  return Math.max(0, ...ordens) + 1;
}

export function resultadoBau(registro, indice, placar) {
  const n = indiceDoSlot(registro.slot);
  if (indice === 0) return { tipo: "susto", texto: SUSTOS[n % SUSTOS.length] };
  if (indice === 1) return { tipo: "premio", texto: PREMIOS[n % PREMIOS.length] };
  if (!registro.vence) return { tipo: "gameover", texto: `${registro.mensagem}\n${RODAPE}` };
  if (outrosTodosEliminados(placar, registro.slot)) return { tipo: "vitoria", texto: "VITÓRIA!" };
  return { tipo: "aguardando", texto: "Abrindo…" };
}

export function retomarTela(registro, slotPlacar, fase, placar) {
  if (fase === "espera") return "espera";
  const meu = slotPlacar || {};
  const baus = meu.baus || 0;
  if (!registro.vence) return meu.eliminado ? "gameover" : "baus";
  if (baus < TOTAL_BAUS) return "baus";
  return outrosTodosEliminados(placar, registro.slot) ? "vitoria" : "aguardando";
}

// I1: só joga depois de ler o estado e ver o próprio slot no placar.
export function prontoParaJogar(temEstado, placar, slot) {
  return !!temEstado && !!(placar && placar[slot]);
}

// I2: a TV inicia a jornada quando só resta uma pessoa e ela já abriu os 3 baús.
export function deveIniciarJornada(placar, fase) {
  if (fase !== "baus") return false;
  const restantes = Object.keys(placar || {}).filter((s) => !placar[s].eliminado);
  return restantes.length === 1 && (placar[restantes[0]].baus || 0) >= TOTAL_BAUS;
}
