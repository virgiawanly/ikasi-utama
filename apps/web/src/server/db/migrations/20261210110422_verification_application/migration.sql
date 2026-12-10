CREATE TYPE "verification_status" AS ENUM('draft', 'submitted', 'under_review', 'needs_correction', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "verification_application" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"status" "verification_status" DEFAULT 'draft'::"verification_status" NOT NULL,
	"full_name" text,
	"nim" text,
	"study_program_id" uuid,
	"entry_year" smallint,
	"graduation_year" smallint,
	"nim_conflict" boolean DEFAULT false NOT NULL,
	"declared_at" timestamp with time zone,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "verification_application_complete_check" CHECK ("status" = 'draft' or ("full_name" is not null and "nim" is not null and "study_program_id" is not null and "entry_year" is not null and "graduation_year" is not null and "declared_at" is not null and "submitted_at" is not null)),
	CONSTRAINT "verification_application_years_check" CHECK ("entry_year" is null or "graduation_year" is null or "entry_year" <= "graduation_year")
);
--> statement-breakpoint
CREATE TABLE "verification_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"application_id" uuid NOT NULL,
	"status" "verification_status" NOT NULL,
	"actor_id" text,
	"note" text,
	"internal_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "verification_application_open_user_key" ON "verification_application" ("user_id") WHERE "status" not in ('approved', 'rejected');--> statement-breakpoint
CREATE INDEX "verification_application_status_idx" ON "verification_application" ("status");--> statement-breakpoint
CREATE INDEX "verification_application_program_nim_idx" ON "verification_application" ("study_program_id","nim");--> statement-breakpoint
CREATE INDEX "verification_event_application_id_idx" ON "verification_event" ("application_id","created_at");--> statement-breakpoint
ALTER TABLE "verification_application" ADD CONSTRAINT "verification_application_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "verification_application" ADD CONSTRAINT "verification_application_study_program_id_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_program"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "verification_event" ADD CONSTRAINT "verification_event_i8JijspVtHNU_fkey" FOREIGN KEY ("application_id") REFERENCES "verification_application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "verification_event" ADD CONSTRAINT "verification_event_actor_id_user_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "user"("id") ON DELETE SET NULL;