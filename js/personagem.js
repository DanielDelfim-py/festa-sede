// Bonequinha original em SVG (estilo fofo/pastel).
const NS = "http://www.w3.org/2000/svg";

const ACESSORIOS = {
  fone: `<path d="M22 34 Q50 4 78 34" fill="none" stroke="#7b3fe4" stroke-width="5"/>
         <rect x="15" y="32" width="11" height="17" rx="5" fill="#7b3fe4"/>
         <rect x="74" y="32" width="11" height="17" rx="5" fill="#7b3fe4"/>`,
  capelo: `<polygon points="50,6 86,20 50,32 14,20" fill="#3a2a4e"/>
           <rect x="36" y="22" width="28" height="10" fill="#3a2a4e"/>
           <path d="M84 20 L86 38" stroke="#ffe27a" stroke-width="3"/>
           <circle cx="86" cy="40" r="3.5" fill="#ffe27a"/>`,
  coroa: `<polygon points="28,24 34,6 44,18 50,2 56,18 66,6 72,24" fill="#ffd84d" stroke="#e0b84a" stroke-width="2"/>`,
  quepe: `<g class="quepe">
           <ellipse cx="50" cy="7" rx="5" ry="8" fill="#fff"/>
           <rect x="35" y="11" width="30" height="18" rx="3" fill="#e8434f"/>
           <rect x="35" y="24" width="30" height="4" fill="#ffd84d"/>
           <circle cx="50" cy="18" r="3.2" fill="#ffd84d"/>
           <path d="M31 28 Q50 34 69 28 L69 31 Q50 38 31 31 Z" fill="#2a1a3a"/>
         </g>`,
  chupeta: `<circle cx="50" cy="56" r="6" fill="#8fd3ff"/><circle cx="50" cy="56" r="2.5" fill="#fff"/>`,
};

export function bonequinha({
  tamanho = 120,
  roupa = "#ff5fa2",
  cabelo = "#5a3322",
  pele = "#f6cfae",
  acessorio = null,
  cabeloLongo = false,
  semCoque = false,
} = {}) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 150");
  svg.setAttribute("width", String(tamanho * (100 / 150)));
  svg.setAttribute("height", String(tamanho));
  svg.classList.add("bonequinha");
  const boca = acessorio === "chupeta" ? "" : `<path d="M43 55 Q50 61 57 55" fill="none" stroke="#7a3a3a" stroke-width="2.5" stroke-linecap="round"/>`;
  svg.innerHTML = `
    <g class="corpo-todo">
      ${cabeloLongo ? `<path class="cabelo-longo" d="M23 44 Q20 80 26 108 Q34 112 40 104 Q36 80 40 60 L60 60 Q64 80 60 104 Q66 112 74 108 Q80 80 77 44 Z" fill="${cabelo}"/>` : ""}
      <g class="perna perna-a"><rect x="36" y="112" width="11" height="28" rx="5" fill="#4a3a6e"/><ellipse cx="41" cy="141" rx="9" ry="5" fill="#fff"/></g>
      <g class="perna perna-b"><rect x="53" y="112" width="11" height="28" rx="5" fill="#4a3a6e"/><ellipse cx="59" cy="141" rx="9" ry="5" fill="#fff"/></g>
      <path d="M30 120 Q30 78 50 76 Q70 78 70 120 Z" fill="${roupa}"/>
      <circle cx="26" cy="96" r="7" fill="${pele}"/><circle cx="74" cy="96" r="7" fill="${pele}"/>
      ${cabeloLongo || semCoque ? "" : `<ellipse class="coque" cx="50" cy="20" rx="12" ry="11" fill="${cabelo}"/>`}
      <circle cx="50" cy="44" r="27" fill="${cabelo}"/>
      <circle cx="50" cy="47" r="23" fill="${pele}"/>
      <path d="M27 42 Q35 22 52 24 Q68 24 74 42 Q60 32 45 34 Q34 36 27 42 Z" fill="${cabelo}"/>
      <circle cx="41" cy="48" r="3.2" fill="#3a2a2a"/><circle cx="59" cy="48" r="3.2" fill="#3a2a2a"/>
      <circle cx="42" cy="47" r="1" fill="#fff"/><circle cx="60" cy="47" r="1" fill="#fff"/>
      <ellipse cx="35" cy="55" rx="4.5" ry="2.8" fill="#ff9ec7" opacity=".7"/>
      <ellipse cx="65" cy="55" rx="4.5" ry="2.8" fill="#ff9ec7" opacity=".7"/>
      ${boca}
      ${acessorio ? ACESSORIOS[acessorio] || "" : ""}
    </g>`;
  return svg;
}
