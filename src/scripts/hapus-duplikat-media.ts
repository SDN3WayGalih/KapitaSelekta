/**
 * Menghapus duplikat Media (alt dan tipe sama), menyisakan yang terbaru.
 * Jalankan dulu tanpa argumen (hanya menampilkan rencana), lalu dengan --hapus.
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import configPromise from '../payload.config'


async function run() {
  const hapus = process.argv.includes('--hapus')
  const payload = await getPayload({ config: configPromise })
  const semua = await payload.find({ collection: 'media', limit: 1000, depth: 0, pagination: false, sort: 'id' })
  const grup = new Map<string, typeof semua.docs>()
  for (const m of semua.docs) {
    const k = `${m.alt ?? ''}|${m.mimeType ?? ''}`
    grup.set(k, [...(grup.get(k) ?? []), m])
  }
  const buang = [...grup.values()].flatMap((g) => g.slice(0, -1))
  console.log(`Total ${semua.docs.length} baris, ${grup.size} foto unik, ${buang.length} duplikat akan dihapus.`)
  console.log('Contoh dihapus:', buang.slice(0, 3).map((m) => `${m.id}:${m.filename}`).join(', '))
  console.log('Contoh dipertahankan:', [...grup.values()].slice(0, 3).map((g) => `${g.at(-1)!.id}:${g.at(-1)!.filename}`).join(', '))
  if (!hapus) return process.exit(0)
  for (const m of buang) await payload.delete({ collection: 'media', id: m.id, context: { disableRevalidate: true } })
  console.log('Selesai menghapus.')
  process.exit(0)
}
run().catch((e) => { console.error(e); process.exit(1) })
