ALTER TABLE "data_langganan" ADD COLUMN "pengajuan_id" integer;--> statement-breakpoint
ALTER TABLE "pembayaran_langganan" ADD COLUMN "pengajuan_id" integer;--> statement-breakpoint
ALTER TABLE "data_langganan" ADD CONSTRAINT "data_langganan_pengajuan_user_fkey" FOREIGN KEY ("pengajuan_id","id_user") REFERENCES "pengajuan_langganan"("id_pengajuan","id_user");--> statement-breakpoint
ALTER TABLE "pembayaran_langganan" ADD CONSTRAINT "pembayaran_langganan_pengajuan_id_fkey" FOREIGN KEY ("pengajuan_id") REFERENCES "pengajuan_langganan"("id_pengajuan");