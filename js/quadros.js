// Quadros animados: entram no lugar das fotos quando uma fase não tem foto.
// Textos (legenda, letreiro) vêm do roteiro protegido, não deste arquivo.
import { bonequinha } from "./personagem.js";

const ANIMACOES = ["casal", "formatura"];

export function tipoQuadro(fase, fotos) {
  if (fotos && fotos.length) return null;
  return ANIMACOES.indexOf(fase.animacao) >= 0 ? fase.animacao : "icone";
}

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

// Emojis que sobem (ou caem) sem parar pelo quadro.
function flutuantes(palco, emojis, qtd, classe) {
  for (let i = 0; i < qtd; i++) {
    const e = el("span", classe, emojis[i % emojis.length]);
    e.style.left = 6 + ((i * 37) % 86) + "%";
    e.style.animationDuration = 3 + (i % 3) * 0.8 + "s";
    e.style.animationDelay = -(i * 0.65).toFixed(2) + "s";
    palco.appendChild(e);
  }
}

export function montarQuadro(tipo, fase, alturaPx) {
  const quadro = el("div", "polaroide animada");
  const palco = el("div", "palco-anim palco-" + tipo);

  if (tipo === "casal") {
    flutuantes(palco, ["💗", "💞", "💕", "❤️"], 12, "sobe");
    const dupla = el("div", "dupla");
    dupla.appendChild(bonequinha({ tamanho: alturaPx, roupa: "#ff5fa2", cabeloLongo: true }));
    dupla.appendChild(el("div", "coracao", "💖"));
    dupla.appendChild(bonequinha({ tamanho: alturaPx * 1.08, roupa: "#5aa7ff", cabelo: "#2a1a10", semCoque: true }));
    palco.appendChild(dupla);
  } else if (tipo === "formatura") {
    flutuantes(palco, ["🎓", "✨", "⭐", "🎓"], 9, "voa");
    const orbita = el("div", "orbita");
    ["💄", "💅", "💋", "🌸"].forEach((e, i) => orbita.appendChild(el("span", "satelite s" + i, e)));
    palco.appendChild(orbita);
    const centro = el("div", "centro");
    centro.appendChild(bonequinha({ tamanho: alturaPx, acessorio: "capelo", cabeloLongo: true }));
    palco.appendChild(centro);
  } else {
    flutuantes(palco, ["✨", "⭐", "✨"], 9, "sobe");
    palco.appendChild(el("div", "icone-grande", fase.icone || "⭐"));
  }

  if (fase.letreiro) palco.appendChild(el("div", "letreiro", fase.letreiro));
  quadro.appendChild(palco);
  quadro.appendChild(el("div", "legenda", fase.legenda || fase.titulo || ""));
  return quadro;
}
