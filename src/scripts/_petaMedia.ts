/**
 * Memetakan nama file sumber (versi slug, huruf kecil) ke ID di Media berdasarkan URUTAN unggah
 * import-dokumentasi.ts. Nama file di Media tidak bisa dipercaya karena Payload menambah/menaikkan
 * angka di ujung nama bila ada nama kembar (mis. ...-2026.jpg menjadi ...-2028.jpg).
 */
import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'

const ROOT = path.resolve(process.cwd(), 'Data SDN 3 Way Galih')
// Urutan harus sama dengan FOLDER di import-dokumentasi.ts
const FOLDER = ['Foto Kepala Sekolah', 'Foto Kegiatan', 'Logo dan Foto Gedung', 'Foto Berita dan Prestasi']

const slug = (name: string) =>
  name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function namaDiharapkan(): string[] {
  return FOLDER.flatMap((f) =>
    fs
      .readdirSync(path.join(ROOT, f))
      .filter((x) => /\.(jpe?g|png)$/i.test(x))
      .sort()
      .map((x) => `${slug(x)}.${/\.png$/i.test(x) ? 'png' : 'jpg'}`),
  )
}

export async function petaMedia(payload: Payload) {
  const diharapkan = namaDiharapkan()
  const { docs } = await payload.find({ collection: 'media', limit: 1000, depth: 0, pagination: false, sort: 'id' })
  // Foto hero diunggah terpisah oleh pasang-hero.ts
  const kandidat = docs.filter((m) => !/^hero/i.test(m.filename ?? '')).slice(-diharapkan.length)
  if (kandidat.length !== diharapkan.length) {
    throw new Error(`Media berisi ${kandidat.length} foto, seharusnya ${diharapkan.length}`)
  }
  const peta = new Map(diharapkan.map((n, i) => [n.toLowerCase(), kandidat[i].id]))
  return {
    get: (file: string) => peta.get(file.toLowerCase()),
    has: (file: string) => peta.has(file.toLowerCase()),
  }
}
