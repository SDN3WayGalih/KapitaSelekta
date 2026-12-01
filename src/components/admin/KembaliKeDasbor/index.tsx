'use client'

import { useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

/**
 * Menu "Dasbor" paling atas di sidebar admin. Markup-nya sama dengan menu bawaan
 * Payload (`nav__link` + `nav__link-indicator` saat aktif) agar gayanya seragam.
 */
export default function KembaliKeDasbor() {
  const pathname = usePathname()
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  const dasbor = adminRoute || '/admin'
  const aktif = pathname === dasbor || pathname === `${dasbor}/`

  const isi = (
    <>
      {aktif && <div className="nav__link-indicator" />}
      <span className="nav__link-label">Dasbor</span>
    </>
  )

  if (aktif) {
    return (
      <div aria-current="page" className="nav__link ta-nav-dasbor" id="nav-dasbor">
        {isi}
      </div>
    )
  }

  return (
    <Link className="nav__link ta-nav-dasbor" href={dasbor} id="nav-dasbor" prefetch={false}>
      {isi}
    </Link>
  )
}
