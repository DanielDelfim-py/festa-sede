// Tenta de novo (com espera crescente, até 15 s) quando o Wi-Fi da festa oscila.
export async function comRetentativa(fn, { esperaMs = 2000, max = Infinity, aoFalhar } = {}) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      return await fn();
    } catch (e) {
      if (tentativa >= max) throw e;
      if (aoFalhar) aoFalhar(e, tentativa);
      const espera = esperaMs * tentativa > 15000 ? 15000 : esperaMs * tentativa;
      await new Promise((r) => setTimeout(r, espera));
    }
  }
}

// Espera a promessa no máximo `ms`; se travar, segue com null.
export function comLimite(promessa, ms) {
  return Promise.race([promessa, new Promise((r) => setTimeout(() => r(null), ms))]);
}
