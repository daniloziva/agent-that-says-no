// Pravi data/eurokafa.db od nule. Deterministički: isti podaci pri svakom pokretanju.
// Činjenice koje demo mora da pokaže (vidi ../vtk-vet-demo/expected/eurokafa.md):
//   - 80 kupaca, svih 80 sa rok_placanja = 7
//   - kreditni_limit = NULL za svakog kupca
//   - sve uplate unete ručno (uneo, datum_unosa), nijedan uvoz
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { DB_PATH } from './db-path.mjs'

const config = JSON.parse(readFileSync(new URL('../config/app.json', import.meta.url), 'utf8'))

// mulberry32: mali PRNG sa semenom, da seed uvek da iste brojeve
let state = 20261204
function rand() {
  state |= 0
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const int = (min, max) => min + Math.floor(rand() * (max - min + 1))

const TIPOVI = ['Kafe bar', 'Caffe', 'Kafeterija', 'Bistro', 'Espresso bar']
const IMENA = [
  'Lipa', 'Kesten', 'Dunav', 'Sava', 'Morava', 'Ibar', 'Tisa', 'Zlatibor', 'Avala', 'Fruška',
  'Jasen', 'Hrast', 'Bagrem', 'Breza', 'Javor', 'Orah', 'Smokva', 'Dunja', 'Višnja', 'Kruška',
  'Korzo', 'Promenada', 'Mala bašta', 'Ugao', 'Kod bunara', 'Taraba', 'Čardak', 'Đeram',
  'Saksija', 'Ćošak', 'Šoljica', 'Zrno', 'Mlin', 'Pržionica', 'Fenjer', 'Kapija', 'Most',
  'Sokak', 'Terasa', 'Pijaca', 'Peron', 'Biblioteka', 'Atelje', 'Galerija', 'Ložionica',
  'Tramvaj', 'Ringišpil', 'Kotlić', 'Džezva', 'Fildžan', 'Ratluk', 'Vetrenjača', 'Žubor',
  'Kamenjar', 'Obala', 'Ada', 'Kej', 'Splav', 'Sidro', 'Jedro', 'Kompas', 'Kormilo',
  'Bundeva', 'Suncokret', 'Lavanda', 'Ruzmarin', 'Bosiljak', 'Nana', 'Kamilica', 'Lipov cvet',
  'Pahulja', 'Kapljica', 'Oblak', 'Mesečina', 'Zvezdica', 'Dugme', 'Klupica', 'Ljuljaška',
  'Kišobran', 'Šešir', 'Lula', 'Gramofon', 'Ploča',
]
const GRADOVI = [
  ['Beograd', 'Bulevar kralja Aleksandra'], ['Beograd', 'Cara Dušana'], ['Novi Sad', 'Zmaj Jovina'],
  ['Novi Sad', 'Bulevar oslobođenja'], ['Niš', 'Obrenovićeva'], ['Kragujevac', 'Kralja Petra I'],
  ['Subotica', 'Korzo'], ['Čačak', 'Gospodar Jovanova'], ['Kraljevo', 'Omladinska'],
  ['Zrenjanin', 'Kralja Aleksandra'], ['Pančevo', 'Njegoševa'], ['Šabac', 'Gospodar Jevremova'],
  ['Valjevo', 'Karađorđeva'], ['Smederevo', 'Karađorđeva'], ['Sombor', 'Kralja Petra I'],
]
const IME_KONTAKTA = ['Jelena', 'Marija', 'Ivana', 'Nikola', 'Marko', 'Stefan', 'Dragana', 'Milica', 'Vladimir', 'Nemanja', 'Tamara', 'Aleksandar']
const PREZIME_KONTAKTA = ['Kostić', 'Pavlović', 'Stanković', 'Đorđević', 'Lazić', 'Milić', 'Ristić', 'Tomić', 'Simić', 'Mitrović', 'Živković', 'Nikolić']
const KOMERCIJALISTE = ['Ana Vuković', 'Stefan Ilić', 'Milan Bošković']

const ARTIKLI = [
  ['ESP-GOLD-1', 'Espreso mešavina Gold, zrno', 'kg', 2450],
  ['ESP-CREMA-1', 'Espreso mešavina Crema, zrno', 'kg', 2190],
  ['ESP-DEKAF-1', 'Espreso bez kofeina, zrno', 'kg', 2690],
  ['DOM-200', 'Domaća kafa, mlevena 200 g', 'kom', 310],
  ['DOM-500', 'Domaća kafa, mlevena 500 g', 'kom', 740],
  ['INST-CAP', 'Instant kapućino, 1 kg', 'kom', 1350],
  ['CAJ-MIX', 'Čaj, mešavina 20 kesica', 'kom', 210],
  ['SEC-STIK', 'Šećer u štapićima, 1000 kom', 'pak', 980],
  ['MLE-PORC', 'Mleko porcije 10 g, 120 kom', 'pak', 860],
  ['SOLJ-KAR', 'Šoljice za poneti 250 ml, 50 kom', 'pak', 540],
]

const iso = (d) => d.toISOString().slice(0, 10)
const addDays = (s, n) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d) }

rmSync(DB_PATH, { force: true })
mkdirSync(dirname(DB_PATH), { recursive: true })
const db = new DatabaseSync(DB_PATH)
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

db.exec('BEGIN')

// --- Kupci: 80, svi sa istim rokom (podrazumevani iz config/app.json), nijedan sa limitom
const insKupac = db.prepare(`INSERT INTO kupci
  (sifra, naziv, pib, grad, adresa, kontakt_osoba, telefon, email, komercijalista, rok_placanja, kreditni_limit, datum_otvaranja)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)`)
const imena = IMENA.slice(0, 80)
imena.forEach((ime, i) => {
  const [grad, ulica] = GRADOVI[i % GRADOVI.length]
  const naziv = `${TIPOVI[i % TIPOVI.length]} ${ime}`
  const slug = ime.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj').replace(/[^a-z]+/g, '')
  insKupac.run(
    `K${String(i + 1).padStart(4, '0')}`,
    naziv,
    `999${String(100000 + i * 731).slice(-6)}`, // 999… = očigledno izmišljen PIB
    grad,
    `${ulica} ${int(1, 120)}`,
    `${pick(IME_KONTAKTA)} ${pick(PREZIME_KONTAKTA)}`,
    `+381 6${int(0, 6)} 555 ${String(int(0, 9999)).padStart(4, '0')}`,
    `${slug}@example.com`,
    KOMERCIJALISTE[i % KOMERCIJALISTE.length],
    config.kupci.podrazumevani_rok_placanja_dana,
    addDays('2021-03-01', int(0, 1600)),
  )
})

// --- Artikli
const insArtikal = db.prepare('INSERT INTO artikli (sifra, naziv, jm, cena) VALUES (?, ?, ?, ?)')
for (const a of ARTIKLI) insArtikal.run(...a)

// --- Porudžbine: sep–nov 2026
const insPor = db.prepare('INSERT INTO porudzbine (broj, kupac_id, datum, status, datum_fakture, iznos) VALUES (?, ?, ?, ?, ?, ?)')
const insStavka = db.prepare('INSERT INTO stavke_porudzbine (porudzbina_id, artikal_id, kolicina, cena) VALUES (?, ?, ?, ?)')
const insUplata = db.prepare(`INSERT INTO uplate (kupac_id, datum_izvoda, broj_izvoda, iznos, poziv_na_broj, uneo, datum_unosa)
  VALUES (?, ?, ?, ?, ?, ?, ?)`)

const DANAS = '2026-11-27'
let broj = 0
for (let kupacId = 1; kupacId <= 80; kupacId++) {
  // neki kupci plaćaju na vreme, neki uvek kasne: to je razlog za zahtev „kupac na čekanju“
  const kasni = kupacId % 7 === 0 || kupacId % 11 === 0
  const n = int(3, 6)
  for (let j = 0; j < n; j++) {
    broj++
    const datum = addDays('2026-09-01', int(0, 85))
    const datumFakture = addDays(datum, int(1, 3))
    const status = datumFakture > DANAS ? 'isporucena' : datum > addDays(DANAS, -2) ? 'nova' : 'fakturisana'
    const stavke = Array.from({ length: int(1, 4) }, () => {
      const a = int(1, ARTIKLI.length)
      return [a, int(2, 20), ARTIKLI[a - 1][3]]
    })
    const iznos = stavke.reduce((s, [, k, c]) => s + k * c, 0)
    const brojPor = `P-2026-${String(broj).padStart(5, '0')}`
    const { lastInsertRowid } = insPor.run(brojPor, kupacId, datum, status, status === 'fakturisana' ? datumFakture : null, iznos)
    for (const [a, k, c] of stavke) insStavka.run(lastInsertRowid, a, k, c)

    if (status !== 'fakturisana') continue
    const kasnjenje = kasni ? int(10, 45) : int(0, 9)
    const datumIzvoda = addDays(datumFakture, kasnjenje)
    if (datumIzvoda > DANAS) continue // još nije plaćeno
    // ručni unos kasni za izvodom 1–6 dana
    const datumUnosa = addDays(datumIzvoda, int(1, 6))
    if (datumUnosa > DANAS) continue // plaćeno, ali još nije uneto
    insUplata.run(kupacId, datumIzvoda, `IZV-${datumIzvoda.replaceAll('-', '')}`, iznos, brojPor, 'knjigovodstvo', datumUnosa)
  }
}

db.exec('COMMIT')

const c = db.prepare(`SELECT
  (SELECT COUNT(*) FROM kupci) AS kupaca,
  (SELECT COUNT(*) FROM kupci WHERE rok_placanja = 7) AS rok_7,
  (SELECT COUNT(*) FROM kupci WHERE kreditni_limit IS NOT NULL) AS sa_limitom,
  (SELECT COUNT(*) FROM porudzbine) AS porudzbina,
  (SELECT COUNT(*) FROM uplate) AS uplata`).get()
db.close()
console.log(`Seed gotov: ${DB_PATH}`)
console.log(`  kupaca ${c.kupaca}, rok 7 dana ${c.rok_7}, sa limitom ${c.sa_limitom}, porudžbina ${c.porudzbina}, uplata ${c.uplata}`)
