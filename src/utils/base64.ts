const ABJAD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const TABEL = (() => {
  const t = new Int16Array(128).fill(-1);
  for (let i = 0; i < ABJAD.length; i++) t[ABJAD.charCodeAt(i)] = i;
  return t;
})();

// Ubah teks base64 menjadi byte.
export function dariBase64(b64: string): Uint8Array {
  const bersih = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const keluar = new Uint8Array(Math.floor((bersih.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < bersih.length; i += 4) {
    const a = TABEL[bersih.charCodeAt(i)];
    const b = TABEL[bersih.charCodeAt(i + 1)];
    const c = i + 2 < bersih.length ? TABEL[bersih.charCodeAt(i + 2)] : -1;
    const d = i + 3 < bersih.length ? TABEL[bersih.charCodeAt(i + 3)] : -1;
    keluar[o++] = (a << 2) | (b >> 4);
    if (c >= 0) keluar[o++] = ((b & 15) << 4) | (c >> 2);
    if (d >= 0) keluar[o++] = ((c & 3) << 6) | d;
  }
  return keluar.slice(0, o);
}