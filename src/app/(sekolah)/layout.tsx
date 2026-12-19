import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { BackToTop, Footer, Navbar, Topbar } from '@/components/sekolah/Chrome'
import { CatatKunjungan, RevealObserver } from '@/components/sekolah/Interactive'
import { getPpdb, getProfilSekolah } from '@/utilities/sekolahData'

import './sekolah.css'

export const metadata: Metadata = {
  description: 'Website resmi SDN 3 Way Galih: informasi sekolah, berita, kegiatan, dan PPDB.',
  title: {
    default: 'SDN 3 Way Galih | Sekolah Dasar Negeri',
    template: '%s | SDN 3 Way Galih',
  },
}

// Semua halaman publik (berita, galeri, profil, dst.) dirender ulang paling lambat tiap jam.
// Tanpa ini, halaman yang gagal ambil data saat build (lalu memakai data dummy tanpa foto)
// tersimpan selamanya di Vercel sampai ada deploy ulang.
export const revalidate = 3600

export default async function SekolahRootLayout({ children }: { children: React.ReactNode }) {
  // Ambil tautan PPDB sekali di layout agar topbar, navbar, dan footer memakai
  // alamat yang diatur admin (panel PPDB, field "Tautan Situs PPDB Resmi").
  const [profil, ppdb] = await Promise.all([
    getProfilSekolah().catch(() => null),
    getPpdb(false).catch(() => null),
  ])
  const ppdbUrl = ppdb?.officialUrl ?? profil?.ppdbUrl ?? null

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="id" suppressHydrationWarning>
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          <Topbar ppdbUrl={ppdbUrl} />
          <Navbar ppdbUrl={ppdbUrl} />
          <main>{children}</main>
          <Footer ppdbUrl={ppdbUrl} />
          <BackToTop />
          <RevealObserver />
          <CatatKunjungan />
        </Providers>
      </body>
    </html>
  )
}
