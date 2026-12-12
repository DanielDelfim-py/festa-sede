// Fase do show: luzes coloridas, plateia pulando, notas, flash e fogos.
// Tudo com transform/opacity para rodar leve na TV.
export const FOTOS_FINAL = 4;
export const PLACA_FINAL = "AMIGO SECRETO";

// Divide a duração da fase entre as conquistas: o item chega (viagem) e o balão fica na tela.
export function tempoItens(duracao, quantidade) {
  const inicio = 1000;
  const porItem = Math.floor((duracao - inicio - 500) / (quantidade || 1));
  const viagem = Math.round(porItem * 0.4);
  return { inicio, viagem, balao: porItem - viagem };
}

const CORES_LUZ = ["#ff5fa2", "#5ad1ff", "#ffe27a", "#b98bff", "#7dffb0"];

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

export function enfeitarPalco(cena, fase = {}) {
  if (fase.letreiro) cena.appendChild(el("div", "telao", fase.letreiro));

  CORES_LUZ.forEach((cor, i) => {
    const luz = el("div", "luz");
    luz.style.left = 6 + i * 21 + "vw";
    luz.style.background = "linear-gradient(" + cor + ", transparent 85%)";
    luz.style.animationDelay = -i * 0.7 + "s";
    luz.style.animationDuration = 2.2 + (i % 3) * 0.6 + "s";
    cena.appendChild(luz);
  });

  cena.appendChild(el("div", "flash"));

  ["✨", "🎆", "✨", "🎇"].forEach((f, i) => {
    const fogo = el("div", "fogo", f);
    fogo.style.left = 12 + i * 22 + "vw";
    fogo.style.top = 14 + (i % 2) * 10 + "vh";
    fogo.style.animationDelay = -i * 0.9 + "s";
    cena.appendChild(fogo);
  });

  ["🎵", "🎶", "🎵", "🎶", "🎵", "🎶", "🎵", "🎶"].forEach((n, i) => {
    const nota = el("div", "nota", n);
    nota.style.left = 8 + i * 11 + "vw";
    nota.style.animationDelay = -i * 0.8 + "s";
    nota.style.animationDuration = 4 + (i % 3) + "s";
    cena.appendChild(nota);
  });

  const plateia = el("div", "plateia");
  for (let i = 0; i < 18; i++) {
    const fa = el("div", "fa");
    fa.style.animationDelay = -((i * 37) % 10) / 10 + "s";
    if (i % 3 === 0) {
      const bastao = el("div", "bastao");
      bastao.style.background = CORES_LUZ[i % CORES_LUZ.length];
      fa.appendChild(bastao);
    }
    plateia.appendChild(fa);
  }
  cena.appendChild(plateia);
}
