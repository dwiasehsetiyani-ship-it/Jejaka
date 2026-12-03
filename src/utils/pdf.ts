import { File } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import { ambilFoto, type EntriRingkas } from '../db/entri';

export type OpsiPdf = { foto: boolean; cuaca: boolean; catatan: boolean; wiki: boolean };

const LEBAR = 595.28;
const TINGGI = 841.89;
const M = 48;
const AKSEN = rgb(181 / 255, 71 / 255, 27 / 255);
const TEKS = rgb(0.17, 0.11, 0.07);
const REDUP = rgb(0.45, 0.38, 0.33);
const GARIS = rgb(0.92, 0.86, 0.81);

// Font standar PDF hanya mendukung huruf Latin dasar, jadi karakter lain diganti tanda tanya.
const aman = (s: string) =>
  s
    .replace(/[^\x20-\x7E\xA0-\xFF\u2022]/g, '?')
    .replace(/\s+/g, ' ')
    .trim();

function bungkus(teks: string, font: PDFFont, ukuran: number, lebar: number): string[] {
  const hasil: string[] = [];
  for (const para of teks.split(/\r?\n/)) {
    const kata = aman(para).split(' ').filter(Boolean);
    let baris = '';
    for (const k of kata) {
      const coba = baris ? `${baris} ${k}` : k;
      if (font.widthOfTextAtSize(coba, ukuran) <= lebar) {
        baris = coba;
      } else {
        if (baris) hasil.push(baris);
        baris = k;
      }
    }
    hasil.push(baris);
  }
  return hasil;
}

export async function buatPdf(
  db: SQLiteDatabase,
  daftar: EntriRingkas[],
  opsi: OpsiPdf,
  rentang: string
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const isi = LEBAR - 2 * M;

  let page: PDFPage = doc.addPage([LEBAR, TINGGI]);
  let y = TINGGI - M;

  const halamanBaru = () => {
    page = doc.addPage([LEBAR, TINGGI]);
    y = TINGGI - M;
  };
  const butuh = (tinggi: number) => {
    if (y - tinggi < M) halamanBaru();
  };
  const teks = (s: string, font: PDFFont, ukuran: number, warna = TEKS) => {
    page.drawText(aman(s), { x: M, y: y - ukuran, size: ukuran, font, color: warna });
    y -= ukuran + 4;
  };

  teks('Jurnal Perjalanan Jejaka', bold, 20, AKSEN);
  teks(`${rentang}  -  ${daftar.length} tempat`, reg, 10, REDUP);
  y -= 6;

  for (const e of daftar) {
    const tgl = new Date(e.tanggal_kunjungan).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const fotos = opsi.foto ? await ambilFoto(db, e.id) : [];
    butuh(110 + (fotos.length ? 130 : 0));

    page.drawLine({ start: { x: M, y }, end: { x: M + isi, y }, thickness: 0.5, color: GARIS });
    y -= 10;

    teks(e.nama_tempat, bold, 14);
    teks([e.kota, tgl].filter(Boolean).join('  -  '), reg, 10, REDUP);
    const kategori = e.kategori.charAt(0).toUpperCase() + e.kategori.slice(1);
    teks(e.rating > 0 ? `${kategori}   |   Rating: ${e.rating}/5` : kategori, bold, 10, AKSEN);
    if (opsi.cuaca && e.suhu !== null) {
      teks(`Cuaca: ${e.suhu}\u00B0C, ${e.kondisi_cuaca ?? ''}`, reg, 10, REDUP);
    }

    if (fotos.length) {
      y -= 4;
      const lebarFoto = (isi - 16) / 3;
      let x = M;
      for (const f of fotos.slice(0, 3)) {
        try {
          const b64 = await new File(f.path_berkas).base64();
          const img = await doc.embedJpg(b64);
          const skala = Math.min(lebarFoto / img.width, 120 / img.height);
          const w = img.width * skala;
          const h = img.height * skala;
          page.drawImage(img, { x, y: y - h, width: w, height: h });
        } catch {}
        x += lebarFoto + 8;
      }
      y -= 126;
    }

    if (opsi.catatan && e.catatan) {
      y -= 2;
      for (const baris of bungkus(e.catatan, reg, 10.5, isi)) {
        butuh(16);
        teks(baris, reg, 10.5);
      }
    }

    if (opsi.wiki && e.wiki_judul && e.wiki_ringkasan) {
      y -= 4;
      const baris = bungkus(e.wiki_ringkasan, reg, 9, isi).slice(0, 6);
      for (const b of baris) {
        butuh(14);
        teks(b, reg, 9, REDUP);
      }
      butuh(14);
      teks(`Sumber: Wikipedia, artikel "${e.wiki_judul}" (CC BY-SA)`, reg, 8, REDUP);
    }

    y -= 12;
  }

  butuh(30);
  teks('Cuaca: Open-Meteo.com (CC BY 4.0). Dibuat dengan Jejaka. Koordinat lokasi tidak disertakan.', reg, 8, REDUP);

  return doc.save();
}