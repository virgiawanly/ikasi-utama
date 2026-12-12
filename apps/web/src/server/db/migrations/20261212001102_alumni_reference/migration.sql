CREATE TYPE "reference_import_status" AS ENUM('completed', 'rejected');--> statement-breakpoint
CREATE TABLE "alumni_reference_record" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"study_program_id" uuid NOT NULL,
	"nim" text NOT NULL,
	"full_name" text NOT NULL,
	"entry_year" smallint NOT NULL,
	"graduation_year" smallint NOT NULL,
	"first_import_id" uuid NOT NULL,
	"last_import_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "alumni_reference_record_years_check" CHECK ("entry_year" <= "graduation_year")
);
--> statement-breakpoint
CREATE TABLE "reference_import" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"number" integer UNIQUE GENERATED ALWAYS AS IDENTITY (sequence name "reference_import_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"status" "reference_import_status" NOT NULL,
	"file_name" text NOT NULL,
	"rejection" text,
	"row_count" integer DEFAULT 0 NOT NULL,
	"created_count" integer DEFAULT 0 NOT NULL,
	"updated_count" integer DEFAULT 0 NOT NULL,
	"skipped_count" integer DEFAULT 0 NOT NULL,
	"error_count" integer DEFAULT 0 NOT NULL,
	"row_errors" jsonb DEFAULT '[]' NOT NULL,
	"university_id" uuid,
	"faculty_id" uuid,
	"study_program_id" uuid,
	"imported_by_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reference_import_one_scope_check" CHECK (num_nonnulls("university_id", "faculty_id", "study_program_id") = 1),
	CONSTRAINT "reference_import_result_check" CHECK (case when "status" = 'completed' then "rejection" is null and "created_count" + "updated_count" + "skipped_count" + "error_count" = "row_count" else "rejection" is not null and "created_count" + "updated_count" = 0 end)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "alumni_reference_record_program_nim_key" ON "alumni_reference_record" ("study_program_id","nim");--> statement-breakpoint
ALTER TABLE "alumni_reference_record" ADD CONSTRAINT "alumni_reference_record_study_program_id_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_program"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "alumni_reference_record" ADD CONSTRAINT "alumni_reference_record_WdOS05ke4rXL_fkey" FOREIGN KEY ("first_import_id") REFERENCES "reference_import"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "alumni_reference_record" ADD CONSTRAINT "alumni_reference_record_last_import_id_reference_import_id_fkey" FOREIGN KEY ("last_import_id") REFERENCES "reference_import"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reference_import" ADD CONSTRAINT "reference_import_university_id_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "university"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reference_import" ADD CONSTRAINT "reference_import_faculty_id_faculty_id_fkey" FOREIGN KEY ("faculty_id") REFERENCES "faculty"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reference_import" ADD CONSTRAINT "reference_import_study_program_id_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_program"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reference_import" ADD CONSTRAINT "reference_import_imported_by_id_user_id_fkey" FOREIGN KEY ("imported_by_id") REFERENCES "user"("id") ON DELETE SET NULL;