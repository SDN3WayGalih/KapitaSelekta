import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Hanya menambah tabel penghitung pengunjung. Hasil generate otomatis sempat ikut
// membawa kolom media/profil_sekolah yang sudah dibuat migrasi sebelumnya
// (snapshot JSON lama tidak sinkron), jadi bagian itu dibuang dari sini.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "kunjungan" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tanggal" varchar NOT NULL,
  	"jumlah" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "kunjungan_id" integer;
  CREATE UNIQUE INDEX IF NOT EXISTS "kunjungan_tanggal_idx" ON "kunjungan" USING btree ("tanggal");
  CREATE INDEX IF NOT EXISTS "kunjungan_updated_at_idx" ON "kunjungan" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "kunjungan_created_at_idx" ON "kunjungan" USING btree ("created_at");
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kunjungan_fk" FOREIGN KEY ("kunjungan_id") REFERENCES "public"."kunjungan"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_kunjungan_id_idx" ON "payload_locked_documents_rels" USING btree ("kunjungan_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_kunjungan_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_kunjungan_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "kunjungan_id";
  DROP TABLE IF EXISTS "kunjungan" CASCADE;`)
}
