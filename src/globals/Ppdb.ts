import type { GlobalConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { anyone } from '../access/anyone'
import { revalidateSekolahGlobal } from '../hooks/revalidateSekolah'

export const Ppdb: GlobalConfig = {
  slug: 'ppdb',
  label: 'PPDB',
  access: {
    read: anyone,
    update: authenticated,
  },
  admin: {
    description: 'Informasi penerimaan peserta didik baru yang tampil di halaman PPDB dan beranda.',
    group: 'Konten Sekolah',
  },
  hooks: {
    afterChange: [revalidateSekolahGlobal],
  },
  fields: [
    {
      name: 'academicYear',
      type: 'text',
      defaultValue: '2026/2027',
      label: 'Tahun Ajaran',
      admin: { hidden: true },
    },
    {
      name: 'bannerTitle',
      type: 'text',
      defaultValue: 'Penerimaan Peserta Didik Baru Tahun Ajaran 2026/2027 Telah Dibuka!',
      label: 'Judul Banner Beranda',
      admin: { hidden: true },
    },
    {
      name: 'bannerDescription',
      type: 'textarea',
      defaultValue:
        'Daftarkan putra-putri Anda sekarang. Kuota terbatas, pendaftaran gratis dan mudah.',
      label: 'Deskripsi Banner Beranda',
      admin: { hidden: true },
    },
    {
      name: 'officialUrl',
      type: 'text',
      label: 'Tautan Situs PPDB Resmi (Redirect)',
      defaultValue: 'https://sd.spmblampung.com',
      admin: {
        description:
          'Tombol "Informasi PPDB" di website mengarah ke alamat ini. Isi dengan alamat lengkap, contoh: https://sd.spmblampung.com',
      },
    },
    {
      type: 'tabs',
      admin: { hidden: true },
      tabs: [
        {
          label: 'Alur Pendaftaran',
          fields: [
            {
              name: 'steps',
              type: 'array',
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/admin/RowLabel#RowLabel' },
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Judul Langkah',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Keterangan',
                  required: true,
                },
              ],
              label: 'Langkah Pendaftaran',
              labels: {
                singular: 'Langkah',
                plural: 'Langkah Pendaftaran',
              },
            },
          ],
        },
        {
          label: 'Timeline',
          fields: [
            {
              name: 'timeline',
              type: 'array',
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/admin/RowLabel#RowLabel' },
              },
              fields: [
                {
                  name: 'date',
                  type: 'text',
                  label: 'Rentang Tanggal',
                  required: true,
                },
                {
                  name: 'title',
                  type: 'text',
                  label: 'Kegiatan',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Keterangan',
                  required: true,
                },
              ],
              label: 'Timeline PPDB',
              labels: {
                singular: 'Timeline',
                plural: 'Timeline PPDB',
              },
            },
          ],
        },
        {
          label: 'Persyaratan',
          fields: [
            {
              name: 'requirements',
              type: 'array',
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/admin/RowLabel#RowLabel' },
              },
              fields: [
                {
                  name: 'requirement',
                  type: 'text',
                  label: 'Persyaratan',
                  required: true,
                },
              ],
              label: 'Syarat Pendaftaran',
              labels: {
                singular: 'Syarat',
                plural: 'Syarat Pendaftaran',
              },
            },
            {
              name: 'registrationForm',
              type: 'upload',
              admin: {
                description: 'File formulir yang dapat diunduh pengunjung (opsional).',
              },
              label: 'Formulir Pendaftaran',
              relationTo: 'media',
            },
          ],
        },
      ],
    },
  ],
}
