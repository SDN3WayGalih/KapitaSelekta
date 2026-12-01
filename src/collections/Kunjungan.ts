import type { CollectionConfig, PayloadRequest } from 'payload'

import { sql } from '@payloadcms/db-postgres'

import { authenticated } from '../access/authenticated'

/** Tanggal hari ini (WIB) dalam format YYYY-MM-DD. */
export const tanggalHariIniWIB = (offsetHari = 0): string => {
  const d = new Date(Date.now() + offsetHari * 24 * 60 * 60 * 1000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d)
}

const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i

/**
 * Jumlah kunjungan website per hari. Satu baris per tanggal.
 * Angka ditambah lewat endpoint `POST /api/kunjungan/catat` yang dipanggil
 * dari halaman publik (sekali per sesi browser per hari).
 */
export const Kunjungan: CollectionConfig = {
  slug: 'kunjungan',
  labels: {
    singular: 'Kunjungan',
    plural: 'Kunjungan Harian',
  },
  access: {
    // Data hanya bisa dilihat admin. Penambahan angka lewat endpoint di bawah,
    // bukan lewat API create/update biasa.
    create: () => false,
    delete: authenticated,
    read: authenticated,
    update: () => false,
  },
  admin: {
    defaultColumns: ['tanggal', 'jumlah'],
    description: 'Jumlah pengunjung website per hari (dicatat otomatis).',
    group: 'Pengaturan',
    hidden: true,
    useAsTitle: 'tanggal',
  },
  defaultSort: '-tanggal',
  endpoints: [
    {
      path: '/catat',
      method: 'post',
      handler: async (req: PayloadRequest) => {
        const ua = req.headers.get('user-agent') || ''
        if (!ua || BOT_UA.test(ua)) {
          return Response.json({ dicatat: false }, { status: 202 })
        }

        const tanggal = tanggalHariIniWIB()

        // Satu perintah atomik: kunjungan yang datang bersamaan tidak saling menimpa.
        await req.payload.db.drizzle.execute(sql`
          INSERT INTO "kunjungan" ("tanggal", "jumlah", "updated_at", "created_at")
          VALUES (${tanggal}, 1, now(), now())
          ON CONFLICT ("tanggal")
          DO UPDATE SET "jumlah" = "kunjungan"."jumlah" + 1, "updated_at" = now()
        `)

        return Response.json({ dicatat: true })
      },
    },
  ],
  fields: [
    {
      name: 'tanggal',
      type: 'text',
      index: true,
      label: 'Tanggal',
      required: true,
      unique: true,
    },
    {
      name: 'jumlah',
      type: 'number',
      defaultValue: 0,
      label: 'Jumlah Kunjungan',
      required: true,
    },
  ],
}
