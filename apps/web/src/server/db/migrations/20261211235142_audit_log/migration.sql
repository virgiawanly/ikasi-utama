CREATE TYPE "audit_outcome" AS ENUM('success', 'denied');--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"number" integer UNIQUE GENERATED ALWAYS AS IDENTITY (sequence name "audit_log_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"action" text NOT NULL,
	"category" text NOT NULL,
	"outcome" "audit_outcome" NOT NULL,
	"actor_id" text,
	"actor_name" text,
	"actor_role" "role",
	"university_id" uuid,
	"faculty_id" uuid,
	"study_program_id" uuid,
	"resource_id" text,
	"resource_label" text NOT NULL,
	"reason" text,
	"note" text,
	"changes" jsonb DEFAULT '[]' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "audit_log_actor_check" CHECK (("actor_id" is null) = ("actor_name" is null) and ("actor_id" is not null or "actor_role" is null)),
	CONSTRAINT "audit_log_one_scope_check" CHECK (num_nonnulls("university_id", "faculty_id", "study_program_id") <= 1)
);
--> statement-breakpoint
CREATE INDEX "audit_log_created_at_idx" ON "audit_log" ("created_at");--> statement-breakpoint
CREATE INDEX "audit_log_actor_id_idx" ON "audit_log" ("actor_id");--> statement-breakpoint
CREATE INDEX "audit_log_study_program_id_idx" ON "audit_log" ("study_program_id");--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_university_id_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "university"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_faculty_id_faculty_id_fkey" FOREIGN KEY ("faculty_id") REFERENCES "faculty"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_study_program_id_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_program"("id") ON DELETE RESTRICT;--> statement-breakpoint
-- Written by hand: audit entries cannot be changed or removed (ADMIN-12).
CREATE FUNCTION "audit_log_refuse_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION 'audit_log is append-only: % refused', TG_OP;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "audit_log_append_only" BEFORE UPDATE OR DELETE OR TRUNCATE ON "audit_log" FOR EACH STATEMENT EXECUTE FUNCTION "audit_log_refuse_change"();
