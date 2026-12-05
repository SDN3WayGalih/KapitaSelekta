import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna', plural: 'Pengguna' },
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    group: 'Pengaturan',
    defaultColumns: ['name', 'email', 'updatedAt'],
    description:
      'Akun yang bisa masuk ke panel admin. Klik "Tambah Baru" untuk membuat akun admin atau guru.',
    listSearchableFields: ['name', 'email'],
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nama',
      admin: { description: 'Nama yang tampil di dasbor, contoh: Admin Utama atau Bu Siti.' },
      required: true,
    },
  ],
  timestamps: true,
}
