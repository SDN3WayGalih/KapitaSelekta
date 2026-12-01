import type { WidgetServerProps } from 'payload'

import { sql } from '@payloadcms/db-postgres'
import React from 'react'

import { tanggalHariIniWIB } from '@/collections/Kunjungan'

import { IconGrafik, IconPengunjung } from '../icons'

type Baris = { tanggal: string; jumlah: number }

const formatAngka = (n: number) => new Intl.NumberFormat('id-ID').format(n)

const formatHari = (tanggal: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${tanggal}T00:00:00Z`),
  )

/** Jumlah pengunjung website: hari ini, 7 dan 30 hari terakhir, total, plus grafik 14 hari. */
export default async function Pengunjung({ req }: WidgetServerProps) {
  const hariIni = tanggalHariIniWIB()
  const mulai7 = tanggalHariIniWIB(-6)
  const mulai30 = tanggalHariIniWIB(-29)
  const mulai14 = tanggalHariIniWIB(-13)

  const db = req.payload.db.drizzle

  const [ringkas, harian] = await Promise.all([
    db.execute(sql`
      SELECT
        COALESCE(SUM("jumlah") FILTER (WHERE "tanggal" = ${hariIni}), 0)::int AS hari_ini,
        COALESCE(SUM("jumlah") FILTER (WHERE "tanggal" >= ${mulai7}), 0)::int AS minggu_ini,
        COALESCE(SUM("jumlah") FILTER (WHERE "tanggal" >= ${mulai30}), 0)::int AS bulan_ini,
        COALESCE(SUM("jumlah"), 0)::int AS total
      FROM "kunjungan"
    `),
    db.execute(sql`
      SELECT "tanggal", "jumlah"::int AS jumlah FROM "kunjungan"
      WHERE "tanggal" >= ${mulai14}
      ORDER BY "tanggal"
    `),
  ])

  const r = ringkas.rows[0] as Record<string, number>
  const peta = new Map((harian.rows as Baris[]).map((b) => [b.tanggal, Number(b.jumlah)]))

  // Lengkapi 14 hari agar hari tanpa kunjungan tetap tampil sebagai 0
  const grafik: Baris[] = Array.from({ length: 14 }, (_, i) => {
    const tanggal = tanggalHariIniWIB(i - 13)
    return { tanggal, jumlah: peta.get(tanggal) ?? 0 }
  })
  const tertinggi = Math.max(1, ...grafik.map((b) => b.jumlah))

  const kartu = [
    { label: 'Hari ini', nilai: r.hari_ini },
    { label: '7 hari terakhir', nilai: r.minggu_ini },
    { label: '30 hari terakhir', nilai: r.bulan_ini },
    { label: 'Total kunjungan', nilai: r.total },
  ]

  return (
    <div className="ta-pengunjung">
      <div className="ta-metrics">
        {kartu.map((k, i) => (
          <div className="ta-card ta-metric ta-metric--statis" key={k.label}>
            <span className="ta-metric__icon">{i === 3 ? <IconGrafik /> : <IconPengunjung />}</span>
            <span className="ta-metric__row">
              <span>
                <span className="ta-metric__label">{k.label}</span>
                <span className="ta-metric__value">{formatAngka(Number(k.nilai))}</span>
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="ta-card ta-grafik">
        <p className="ta-grafik__judul">Kunjungan 14 hari terakhir</p>
        <ul className="ta-grafik__batang" aria-label="Grafik kunjungan 14 hari terakhir">
          {grafik.map((b) => (
            <li key={b.tanggal} title={`${formatHari(b.tanggal)}: ${formatAngka(b.jumlah)} kunjungan`}>
              <span className="ta-grafik__nilai">{b.jumlah > 0 ? formatAngka(b.jumlah) : ''}</span>
              <span
                className="ta-grafik__bar"
                style={{ height: `${Math.max(2, (b.jumlah / tertinggi) * 100)}%` }}
              />
              <span className="ta-grafik__tgl">{formatHari(b.tanggal)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
