// Revisi song28 — lagu yang paling lama muter di kepala
// Satu baris pengakuan, disusun dari potongan adegan supaya gampang dicek.
import * as fs from "node:fs";
import * as path from "node:path";

type Batasan = { minimal: number; maksimal: number };
const BATAS: Batasan = { minimal: 1, maksimal: 200 };

const potonganAdegan: string[] = [
  "Fleetwood Mac's ",
  '"Landslide": ',
  "every birthday-eve drive home ",
  "I replay Stevie Nicks cracking on ",
  '"children get older" ',
  "three times, pretending it's the road ",
  "making my eyes water.",
];

function rakitBaris(bagian: readonly string[]): string {
  let hasil = "";
  for (const sepotong of bagian) hasil += sepotong;
  return hasil;
}

function periksaBaris(teks: string, batas: Batasan): void {
  const adaBarisBaru = [...teks].some((huruf) => huruf === "\n" || huruf === "\r");
  if (adaBarisBaru) throw new Error("satu baris saja, tanpa line break");
  if (teks.length < batas.minimal || teks.length > batas.maksimal) {
    throw new Error(`panjang ${teks.length} di luar ${batas.minimal}-${batas.maksimal}`);
  }
}

function simpan(teks: string): string {
  const folderTujuan = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  fs.mkdirSync(folderTujuan, { recursive: true });
  const berkasTujuan = path.join(folderTujuan, "entry.txt");
  fs.writeFileSync(berkasTujuan, teks, { encoding: "utf8" });
  return berkasTujuan;
}

const pengakuan = rakitBaris(potonganAdegan);
periksaBaris(pengakuan, BATAS);
simpan(pengakuan);
console.log(`[${pengakuan.length} karakter] ${pengakuan}`);
