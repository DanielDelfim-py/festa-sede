// Efeitos sonoros sintetizados com Web Audio (sem arquivos).
let ctx = null;

export async function ativar() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === "suspended") await ctx.resume();
}

export function contexto() {
  return ctx;
}

export function ativo() {
  return !!ctx && ctx.state === "running";
}

function nota(freq, inicio, duracao, { tipo = "triangle", volume = 0.18, deslizarPara = null } = {}) {
  const t0 = ctx.currentTime + inicio;
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t0);
  if (deslizarPara) osc.frequency.exponentialRampToValueAtTime(deslizarPara, t0 + duracao);
  ganho.gain.setValueAtTime(0.0001, t0);
  ganho.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
  osc.connect(ganho).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duracao + 0.05);
}

function arpejo(freqs, passo, duracao, opcoes) {
  freqs.forEach((f, i) => nota(f, i * passo, duracao, opcoes));
}

const SONS = {
  bau: () => arpejo([330, 392, 523], 0.07, 0.15),
  susto: () => nota(600, 0, 0.35, { tipo: "sawtooth", volume: 0.12, deslizarPara: 150 }),
  premio: () => arpejo([784, 988, 1319], 0.08, 0.18),
  item: () => arpejo([988, 1319], 0.06, 0.12, { tipo: "square", volume: 0.08 }),
  eliminado: () => nota(440, 0, 0.5, { tipo: "square", volume: 0.1, deslizarPara: 110 }),
  gameover: () => arpejo([392, 330, 262, 196], 0.22, 0.3, { tipo: "square", volume: 0.1 }),
  vitoria: () => arpejo([523, 659, 784, 1047, 784, 1047], 0.12, 0.25),
  fanfarra: () => {
    arpejo([523, 523, 523, 659, 784], 0.14, 0.2, { tipo: "square", volume: 0.09 });
    arpejo([659, 784, 1047], 0.18, 0.6, { volume: 0.14 });
  },
};

export function tocar(nome) {
  if (!ativo() || !SONS[nome]) return;
  SONS[nome]();
}
