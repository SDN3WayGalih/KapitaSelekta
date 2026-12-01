'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const ID_INPUT = 'field-password'
const KELAS_WADAH = 'ta-password-wrap'

const IconMata = () => (
  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const IconMataTertutup = () => (
  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
    <path d="M10.6 5.6A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.4 3.2M6.6 6.6C3.9 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.9 0 3.5-.6 4.9-1.4" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </svg>
)

/**
 * Tombol mata di dalam kotak kata sandi halaman login untuk menampilkan/menyembunyikan
 * kata sandi. Form login Payload tidak menyediakan slot di dalam field, jadi tombol
 * disisipkan lewat portal ke pembungkus input `#field-password`.
 *
 * Payload me-render ulang input setiap kali pengguna mengetik dan mengembalikan
 * `type="password"`. Karena itu `type` diawasi dengan MutationObserver dan selalu
 * dikembalikan ke pilihan pengguna, supaya tombol tidak perlu diklik dua kali.
 */
export default function TampilkanPassword() {
  const [wadah, setWadah] = useState<HTMLElement | null>(null)
  const [terlihat, setTerlihat] = useState(false)
  const terlihatRef = useRef(false)

  const terapkan = useCallback(() => {
    const input = document.getElementById(ID_INPUT) as HTMLInputElement | null
    if (!input) return
    const diinginkan = terlihatRef.current ? 'text' : 'password'
    if (input.type !== diinginkan) input.type = diinginkan

    // Jika input dipasang ulang di pembungkus baru, pindahkan tombol ikut ke sana
    const induk = input.parentElement
    if (induk && !induk.classList.contains(KELAS_WADAH)) {
      induk.classList.add(KELAS_WADAH)
      setWadah(induk)
    }
  }, [])

  useEffect(() => {
    const form = document.getElementById(ID_INPUT)?.closest('form')
    if (!form) return
    terapkan()
    const observer = new MutationObserver(terapkan)
    observer.observe(form, {
      attributeFilter: ['type'],
      attributes: true,
      childList: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [terapkan])

  const ubah = () => {
    terlihatRef.current = !terlihatRef.current
    setTerlihat(terlihatRef.current)
    terapkan()
  }

  if (!wadah) return null

  return createPortal(
    <button
      aria-controls={ID_INPUT}
      aria-label={terlihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      aria-pressed={terlihat}
      className="ta-password-toggle"
      onClick={ubah}
      // Jangan ambil fokus dari input, supaya pengguna bisa lanjut mengetik
      onMouseDown={(e) => e.preventDefault()}
      title={terlihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      type="button"
    >
      {terlihat ? <IconMataTertutup /> : <IconMata />}
    </button>,
    wadah,
  )
}
