// A jornada da vida da vencedora, em autoplay na TV. O roteiro (fases) vem do banco protegido.
import { bonequinha } from "./personagem.js";
import { tocar } from "./som.js";
import { iniciarMusica, pausarMusica, pararMusica, ritmoMusica } from "./musica.js";
import { confete } from "./efeitos.js";
import { tipoQuadro, montarQuadro } from "./quadros.js";
import { enfeitarPalco, FOTOS_FINAL, PLACA_FINAL, tempoItens } from "./palco.js";

const DURACAO_MAPA_MS = 3500;

const POS_X = [8, 22, 36, 50, 64, 78, 92];
const POS_Y = [70, 54, 68, 50, 66, 48, 60];

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function alturaPx(fator = 1) {
  return Math.round(window.innerHeight * 0.24 * fator);
}

export async function iniciarJornada(container, dados, { velocidade = 1, aPartirDe = 1 } = {}) {
  const FASES = (dados.fases || []).filter((f) => f.numero >= aPartirDe);
  const ctl = { pausado: false };
  const raiz = el("div", "jornada");
  raiz.appendChild(el("div", "selo-pausa", "⏸ PAUSADO"));
  container.appendChild(raiz);

  const alternarPausa = (ev) => {
    if (ev.type === "keydown" && !["Enter", " ", "MediaPlayPause"].includes(ev.key)) return;
    ctl.pausado = !ctl.pausado;
    raiz.classList.toggle("pausado", ctl.pausado);
    pausarMusica(ctl.pausado);
  };
  window.addEventListener("keydown", alternarPausa);
  iniciarMusica();

  // Espera que respeita a pausa e a velocidade (prévia acelerada).
  async function esperar(ms) {
    let restante = ms / velocidade;
    while (restante > 0) {
      await new Promise((r) => setTimeout(r, 100));
      if (!ctl.pausado) restante -= 100;
    }
  }

  async function trocarCamada(nova) {
    nova.classList.add("camada", "oculta");
    raiz.appendChild(nova);
    nova.getBoundingClientRect();
    nova.classList.remove("oculta");
    const antigas = [...raiz.querySelectorAll(".camada")].filter((c) => c !== nova);
    antigas.forEach((c) => c.classList.add("oculta"));
    await esperar(800);
    antigas.forEach((c) => c.remove());
  }

  // ---------- mapa ----------
  async function mostrarMapa(indice) {
    const mapa = el("div", "mapa");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("trilha");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const d = POS_X.map((x, i) => `${i ? "L" : "M"}${x},${POS_Y[i]}`).join(" ");
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="0.5 2.2" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:1.2vh"/>`;
    mapa.appendChild(svg);
    const fase = FASES[indice];
    mapa.appendChild(el("div", "titulo-mapa", `Fase ${fase.numero}: ${fase.titulo}`));
    FASES.forEach((f, i) => {
      const no = el("div", "no " + (i < indice ? "feito" : i === indice ? "atual" : "travado"));
      no.style.left = POS_X[i] + "%";
      no.style.top = POS_Y[i] + "%";
      no.appendChild(el("div", "bolinha", i < indice ? "⭐" : i === indice ? f.icone : "🔒"));
      no.appendChild(el("div", "rotulo", `${f.numero} · ${f.titulo}`));
      mapa.appendChild(no);
    });
    const viajante = el("div", "viajante correndo");
    viajante.appendChild(bonequinha({ tamanho: alturaPx(0.5), cabeloLongo: true }));
    const de = Math.max(0, indice - 1);
    viajante.style.left = POS_X[de] + "%";
    viajante.style.top = POS_Y[de] - 6 + "%";
    mapa.appendChild(viajante);
    await trocarCamada(mapa);
    viajante.getBoundingClientRect();
    viajante.style.transitionDuration = 2.5 / velocidade + "s";
    viajante.style.left = POS_X[indice] + "%";
    viajante.style.top = POS_Y[indice] - 6 + "%";
    await esperar(DURACAO_MAPA_MS - 800);
  }

  // ---------- cena base ----------
  function montarCena(fase) {
    const cena = el("div", "cena");
    const ceu = el("div", "ceu");
    ceu.style.background = `linear-gradient(${fase.ceu[0]}, ${fase.ceu[1]})`;
    cena.appendChild(ceu);
    if (fase.palco) {
      for (const x of [15, 45, 75]) {
        const f = el("div", "feixe");
        f.style.left = x + "vw";
        f.style.animationDelay = -x / 20 + "s";
        cena.appendChild(f);
      }
      enfeitarPalco(cena, fase);
    }
    for (let i = 0; i < 4; i++) {
      const n = el("div", "nuvem");
      n.style.top = 8 + i * 9 + "vh";
      n.style.animationDuration = 18 + i * 6 + "s";
      n.style.animationDelay = -i * 7 + "s";
      if (fase.palco) n.style.opacity = "0.15";
      cena.appendChild(n);
    }
    const chao = el("div", "chao");
    chao.style.background = fase.chao;
    cena.appendChild(chao);
    cena.appendChild(el("div", "listras"));
    cena.appendChild(el("div", "faixa", `FASE ${fase.numero} · ${fase.titulo.toUpperCase()}`));
    return cena;
  }

  function ator(cena, opcoes, esquerdaVw, rotulo) {
    const a = el("div", "ator correndo");
    if (rotulo) a.appendChild(el("div", "placa", rotulo));
    a.appendChild(bonequinha({ ...opcoes, tamanho: alturaPx(opcoes.fator || 1) }));
    a.style.left = esquerdaVw + "vw";
    cena.appendChild(a);
    return a;
  }

  async function sequenciaItens(cena, itens, duracao) {
    if (!itens.length) return;
    const { inicio, viagem, balao: tempoBalao } = tempoItens(duracao, itens.length);
    await esperar(inicio);
    for (const item of itens) {
      const e = el("div", "item", item.emoji);
      e.style.left = "105vw";
      e.style.transition = `left ${viagem / velocidade}ms linear`;
      cena.appendChild(e);
      e.getBoundingClientRect();
      e.style.left = "22vw";
      await esperar(viagem);
      e.classList.add("pego");
      tocar("item");
      const balao = el("div", "balao", item.conquista);
      cena.appendChild(balao);
      await esperar(tempoBalao);
      balao.remove();
      e.remove();
    }
  }

  async function sequenciaFotos(cena, fotos, duracao, fase) {
    const pilha = el("div", "pilha");
    cena.appendChild(pilha);
    const tipo = fase ? tipoQuadro(fase, fotos) : null;
    if (tipo) {
      await esperar(2500);
      const quadro = montarQuadro(tipo, fase, alturaPx(0.7));
      quadro.style.transform = "rotate(" + (Math.random() * 6 - 3).toFixed(1) + "deg)";
      pilha.appendChild(quadro);
      return;
    }
    if (!fotos.length) return;
    const intervalo = Math.min(5000, (duracao - 3000) / fotos.length);
    await esperar(2500);
    for (const url of fotos) {
      const p = el("div", "polaroide");
      p.style.transform = "rotate(" + (Math.random() * 12 - 6).toFixed(1) + "deg" + ")";
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      p.appendChild(img);
      pilha.appendChild(p);
      while (pilha.children.length > 4) pilha.firstChild.remove();
      await esperar(intervalo);
    }
  }

  async function tocarFase(fase, fotos) {
    const cena = montarCena(fase);
    (fase.aliados || []).forEach((a, i) =>
      ator(cena, { roupa: a.roupa, cabelo: a.cabelo, pele: a.pele, cabeloLongo: a.cabeloLongo, semCoque: a.semCoque, fator: a.tamanho * 0.9 }, 5 + i * 5.5, a.rotulo),
    );
    const heroi = ator(
      cena,
      { acessorio: fase.acessorio, roupa: fase.roupa || "#ff5fa2", fator: fase.tamanho, cabeloLongo: true },
      22,
      dados.nome,
    );
    if (fase.palco) heroi.className = "ator dancando";
    if (fase.parceiro) {
      const p = fase.parceiro;
      ator(cena, { roupa: p.roupa, cabelo: p.cabelo, semCoque: p.semCoque, fator: p.tamanho }, 13, p.rotulo);
    }
    await trocarCamada(cena);
    await Promise.all([
      sequenciaItens(cena, fase.itens, fase.duracaoMs),
      sequenciaFotos(cena, fotos, fase.duracaoMs, fase),
      esperar(fase.duracaoMs - 800),
    ]);
    return heroi;
  }

  // ---------- fase 7 e revelação ----------
  async function faseFinal(fase, fotos) {
    const cena = montarCena(fase);
    const sede = el("div", "sede");
    sede.appendChild(el("div", "casa", "🏡"));
    sede.appendChild(el("div", "placa-sede", PLACA_FINAL));
    cena.appendChild(sede);
    const bau = el("div", "bau-final", "🎁");
    cena.appendChild(bau);
    const heroi = ator(cena, { acessorio: fase.acessorio, fator: fase.tamanho, cabeloLongo: true }, 18, dados.nome);
    heroi.style.transitionDuration = 6 / velocidade + "s";
    await trocarCamada(cena);
    const fotosPromessa = sequenciaFotos(cena, fotos.slice(0, FOTOS_FINAL), 14000);
    heroi.getBoundingClientRect();
    heroi.style.left = "52vw";
    await esperar(6000);
    heroi.classList.remove("correndo");
    bau.classList.add("bau--tremendo");
    tocar("susto");
    await esperar(2500);
    bau.classList.remove("bau--tremendo");
    bau.textContent = "✨";
    tocar("vitoria");
    confete(60);
    await fotosPromessa;
    await esperar(Math.max(1000, fase.duracaoMs - 10000));
    await revelacaoFinal(dados.nome, dados.revelador);
  }

  async function revelacaoFinal(nome, revelador) {
    const tela = el("div", "revelacao");
    const coroa = bonequinha({ tamanho: alturaPx(0.9), acessorio: "coroa", cabeloLongo: true });
    const linhas = [
      el("div", "linha l1", `PARABÉNS, ${nome.toUpperCase()}!`),
      el("div", "linha l2", "VOCÊ VENCEU 🏆"),
      el("div", "linha l3", "SEU AMIGO SECRETO É…"),
      el("div", "linha l4", revelador.toUpperCase() + "!"),
    ];
    tela.appendChild(coroa);
    linhas.forEach((l) => tela.appendChild(l));
    pararMusica();
    await trocarCamada(tela);
    linhas[0].classList.add("mostra");
    tocar("vitoria");
    await esperar(1500);
    linhas[1].classList.add("mostra");
    await esperar(2500);
    linhas[2].classList.add("mostra");
    await esperar(3000);
    linhas[3].classList.add("mostra");
    tocar("fanfarra");
    confete(140, 9000);
    const chuva = setInterval(() => !ctl.pausado && confete(60, 8000), 5000);
    raiz.dataset.final = "sim";
    window.removeEventListener("keydown", alternarPausa);
    return chuva;
  }

  // ---------- roteiro ----------
  for (let i = 0; i < FASES.length; i++) {
    const fase = FASES[i];
    const fotos = (dados.fotos && dados.fotos[fase.id]) || [];
    ritmoMusica(fase.numero);
    await mostrarMapa(i);
    if (fase.final) await faseFinal(fase, fotos);
    else await tocarFase(fase, fotos);
  }
}
