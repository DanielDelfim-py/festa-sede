// Trilha de fundo da jornada: melodia original no estilo 8 bits (videogame antigo).
// Tudo sintetizado com Web Audio; toca em loop por baixo dos efeitos sonoros.
import { contexto } from "./som.js";

const NOMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function frequencia(nota) {
  if (!nota || nota === "-") return null;
  const m = /^([A-G])(#?)(\d)$/.exec(nota);
  if (!m) return null;
  const semitom = NOMES[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (semitom - 69) / 12);
}

// Uma nota por colcheia ("-" = pausa). 8 compassos de 8 colcheias.
// prettier-ignore
export const MELODIA = [
  "E5", "G5", "C6", "G5", "E5", "G5", "A5", "G5",
  "E5", "-", "C5", "E5", "A5", "-", "G5", "E5",
  "F5", "A5", "C6", "A5", "F5", "A5", "C6", "D6",
  "D6", "-", "B5", "G5", "D5", "-", "G5", "-",
  "E5", "G5", "C6", "E6", "D6", "C6", "B5", "C6",
  "A5", "-", "E5", "A5", "C6", "-", "B5", "A5",
  "F5", "A5", "C6", "F5", "G5", "B5", "D6", "G5",
  "C6", "-", "G5", "E5", "C5", "-", "-", "-",
];

// prettier-ignore
export const BAIXO = [
  "C3", "-", "G3", "-", "C4", "-", "G3", "-",
  "A2", "-", "E3", "-", "A3", "-", "E3", "-",
  "F2", "-", "C3", "-", "F3", "-", "C3", "-",
  "G2", "-", "D3", "-", "G3", "-", "D3", "-",
  "C3", "-", "G3", "-", "C4", "-", "G3", "-",
  "A2", "-", "E3", "-", "A3", "-", "E3", "-",
  "F2", "-", "C3", "-", "G2", "-", "D3", "-",
  "C3", "-", "G3", "-", "C3", "-", "-", "-",
];

// Fase 1 a 150 bpm (colcheia 0,2 s) acelerando até 250 bpm na fase 7.
export function colcheiaDaFase(numero) {
  const n = numero < 1 ? 1 : numero > 7 ? 7 : numero;
  return 0.2 - ((n - 1) * 0.08) / 6;
}

let colcheia = colcheiaDaFase(1);
const VOLUME = 0.6;

let mestre = null;
let ruido = null;
let timer = null;
let passo = 0;
let proximo = 0;

function tom(ctx, freq, t, dur, tipo, vol) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(mestre);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function chimbal(ctx, t, vol) {
  if (!ruido) {
    ruido = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = ruido;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  src.connect(g);
  g.connect(mestre);
  src.start(t);
}

function agendar() {
  const ctx = contexto();
  if (!ctx) return;
  while (proximo < ctx.currentTime + 0.3) {
    const i = passo % MELODIA.length;
    const fm = frequencia(MELODIA[i]);
    const fb = frequencia(BAIXO[i]);
    if (fm) tom(ctx, fm, proximo, colcheia * 0.9, "square", 0.045);
    if (fb) tom(ctx, fb, proximo, colcheia * 1.8, "triangle", 0.12);
    chimbal(ctx, proximo, i % 2 ? 0.02 : 0.035);
    proximo += colcheia;
    passo++;
  }
}

export function ritmoMusica(numeroFase) {
  colcheia = colcheiaDaFase(numeroFase);
}

export function iniciarMusica() {
  const ctx = contexto();
  if (!ctx || timer) return;
  mestre = ctx.createGain();
  mestre.gain.setValueAtTime(VOLUME, ctx.currentTime);
  mestre.connect(ctx.destination);
  passo = 0;
  proximo = ctx.currentTime + 0.1;
  timer = setInterval(agendar, 100);
  agendar();
}

export function pausarMusica(pausado) {
  const ctx = contexto();
  if (!ctx || !mestre) return;
  if (pausado) {
    clearInterval(timer);
    timer = null;
    mestre.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
  } else if (!timer) {
    mestre.gain.setTargetAtTime(VOLUME, ctx.currentTime, 0.05);
    proximo = ctx.currentTime + 0.1;
    timer = setInterval(agendar, 100);
  }
}

export function pararMusica() {
  const ctx = contexto();
  clearInterval(timer);
  timer = null;
  if (ctx && mestre) {
    const m = mestre;
    m.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    setTimeout(() => m.disconnect(), 3000);
  }
  mestre = null;
}
