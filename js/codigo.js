// Abre o pacote cifrado da TV com o código de 6 dígitos (par de admin/codigo.py).
const ITERACOES = 200000;

function deHex(h) {
  const b = new Uint8Array(h.length / 2);
  for (let i = 0; i < b.length; i++) b[i] = parseInt(h.substr(i * 2, 2), 16);
  return b;
}

export async function decifrar(pacote, codigo) {
  const dados = deHex(pacote.dados);
  const senha = new Uint8Array(String(codigo).split("").map((c) => c.charCodeAt(0)));
  const base = await crypto.subtle.importKey("raw", senha, { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: deHex(pacote.sal), iterations: ITERACOES, hash: "SHA-256" },
    base,
    dados.length * 8,
  );
  const chave = new Uint8Array(bits);
  let texto = "";
  for (let i = 0; i < dados.length; i++) texto += String.fromCharCode(dados[i] ^ chave[i]);
  const partes = texto.split("|");
  if (partes.length !== 3 || partes[0] !== "OK") return null;
  return { g: partes[1], j: partes[2] };
}
