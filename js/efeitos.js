// Efeitos visuais compartilhados.
const CORES = ["#ff5fa2", "#8fd3ff", "#ffe27a", "#8fdcae", "#b07cff", "#ffb06b"];

export function confete(quantidade = 80, duracaoMs = 7000) {
  const camada = document.createElement("div");
  camada.className = "confete-camada";
  for (let i = 0; i < quantidade; i++) {
    const c = document.createElement("div");
    c.className = "confete";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = CORES[i % CORES.length];
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 1.5 + "s";
    camada.appendChild(c);
  }
  document.body.appendChild(camada);
  setTimeout(() => camada.remove(), duracaoMs);
}
