CREATE TABLE "ai_chat_messages" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"role" varchar(20) NOT NULL,
	"content" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_insights" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"insight_type" varchar(50) NOT NULL,
	"vehicle_id" varchar,
	"data" jsonb NOT NULL,
	"confidence" integer,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "car_components" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"make" varchar(100) NOT NULL,
	"model" varchar(100) NOT NULL,
	"year" integer NOT NULL,
	"component_name" varchar(200) NOT NULL,
	"category" varchar(100) NOT NULL,
	"description" text NOT NULL,
	"position" jsonb NOT NULL,
	"scale" jsonb,
	"rotation" jsonb,
	"mesh_url" text,
	"color" varchar(50),
	"is_system" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "international_parts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"part_number" varchar(100) NOT NULL,
	"manufacturer_part_number" varchar(100),
	"name" varchar(300) NOT NULL,
	"description" text,
	"category" varchar(100),
	"subcategory" varchar(100),
	"manufacturer" varchar(200) NOT NULL,
	"manufacturer_id" varchar(100),
	"manufacturer_country" varchar(100),
	"compatible_makes" text[],
	"compatible_models" text[],
	"compatible_year_start" integer,
	"compatible_year_end" integer,
	"price" integer,
	"currency" varchar(10) DEFAULT 'USD',
	"availability_status" varchar(50),
	"supplier_name" varchar(200),
	"supplier_country" varchar(100),
	"supplier_url" text,
	"shipping_available" varchar(50),
	"estimated_delivery_days" integer,
	"specifications" jsonb,
	"image_url" text,
	"weight" integer,
	"dimensions" jsonb,
	"is_oem" integer DEFAULT 0,
	"quality" varchar(50),
	"warranty" varchar(200),
	"data_source" varchar(100),
	"external_id" varchar(100),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "maintenance_forecasts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"service_name" varchar(200) NOT NULL,
	"forecast_mileage" integer NOT NULL,
	"timing" varchar(100),
	"severity" varchar(20) NOT NULL,
	"estimated_cost_cents" integer,
	"is_oem_interval" integer DEFAULT 0,
	"forecast_period" varchar(50) DEFAULT '30000_miles',
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "maintenance_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"template_id" varchar,
	"date" timestamp NOT NULL,
	"mileage" integer NOT NULL,
	"category" varchar(100) NOT NULL,
	"part_name" varchar(200) NOT NULL,
	"service_type" varchar(50) NOT NULL,
	"cost" integer,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "maintenance_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"name" varchar(200) NOT NULL,
	"category" varchar(100) NOT NULL,
	"part_name" varchar(200),
	"service_type" varchar(50) NOT NULL,
	"estimated_cost" integer,
	"notes" text,
	"interval_mileage" integer,
	"interval_months" integer,
	"vehicle_type" varchar(20),
	"priority" varchar(20) DEFAULT 'medium',
	"is_system" integer DEFAULT 0 NOT NULL,
	"apply_by_mileage_and_time" varchar(20) DEFAULT 'either',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vehicle_analytics" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"driving_behavior_analysis" text,
	"wear_patterns" text,
	"fuel_efficiency_trends" text,
	"known_weak_points" text[],
	"anomalies_detected" jsonb,
	"recommended_actions" text[],
	"summary_insight" text,
	"performance_flags" jsonb,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "predictive_maintenance_predictions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"component_name" varchar(200) NOT NULL,
	"failure_risk_percent" integer NOT NULL,
	"severity" varchar(20) NOT NULL,
	"estimated_mileage_remaining" integer,
	"estimated_time_remaining" varchar(100),
	"prediction_reason" text NOT NULL,
	"cost_estimate_cents" integer,
	"related_components" text[],
	"is_oem_recommended" integer DEFAULT 0,
	"confidence_score" integer,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "system_health_scores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"system_name" varchar(100) NOT NULL,
	"health_score" integer NOT NULL,
	"baseline" integer,
	"issues" jsonb,
	"recommendations" text[],
	"last_assessed_at" timestamp DEFAULT now(),
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_follows" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"follower_id" varchar NOT NULL,
	"following_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_vizos" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"media_url" text NOT NULL,
	"media_type" varchar(20) NOT NULL,
	"title" varchar(200) NOT NULL,
	"description" text,
	"music_track" varchar(200),
	"music_artist" varchar(200),
	"spotify_track_id" varchar(100),
	"spotify_track_name" varchar(300),
	"spotify_artist_names" text[],
	"spotify_preview_url" text,
	"spotify_external_url" text,
	"spotify_album_art" text,
	"thumbnail_url" text,
	"view_count" integer DEFAULT 0 NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"is_public" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"role" varchar(50),
	"phone_number" varchar(20),
	"work_email" varchar(255),
	"instagram" varchar(100),
	"twitter" varchar(100),
	"location" varchar(200),
	"birthday" timestamp,
	"bio" text,
	"preferred_latitude" text,
	"preferred_longitude" text,
	"preferred_location_name" varchar(200),
	"preferred_zip_code" varchar(10),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "vehicle_mileage_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"mileage" integer NOT NULL,
	"recorded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"make" varchar(100) NOT NULL,
	"model" varchar(100) NOT NULL,
	"year" integer NOT NULL,
	"vehicle_type" varchar(20) NOT NULL,
	"current_mileage" integer DEFAULT 0 NOT NULL,
	"vin" varchar(17),
	"license_plate" varchar(20),
	"color" varchar(50),
	"nickname" varchar(100),
	"oil_type" varchar(30) DEFAULT 'synthetic_blend',
	"driving_behavior" varchar(30) DEFAULT 'normal',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vizo_comment_likes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"comment_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vizo_comments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vizo_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vizo_likes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vizo_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "ai_chat_messages" ADD CONSTRAINT "ai_chat_messages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_insights" ADD CONSTRAINT "ai_insights_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_insights" ADD CONSTRAINT "ai_insights_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_forecasts" ADD CONSTRAINT "maintenance_forecasts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_forecasts" ADD CONSTRAINT "maintenance_forecasts_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_template_id_maintenance_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."maintenance_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_templates" ADD CONSTRAINT "maintenance_templates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_analytics" ADD CONSTRAINT "vehicle_analytics_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_analytics" ADD CONSTRAINT "vehicle_analytics_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "predictive_maintenance_predictions" ADD CONSTRAINT "predictive_maintenance_predictions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "predictive_maintenance_predictions" ADD CONSTRAINT "predictive_maintenance_predictions_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "system_health_scores" ADD CONSTRAINT "system_health_scores_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "system_health_scores" ADD CONSTRAINT "system_health_scores_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_follows" ADD CONSTRAINT "user_follows_follower_id_users_id_fk" FOREIGN KEY ("follower_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_follows" ADD CONSTRAINT "user_follows_following_id_users_id_fk" FOREIGN KEY ("following_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_vizos" ADD CONSTRAINT "user_vizos_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_mileage_logs" ADD CONSTRAINT "vehicle_mileage_logs_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_mileage_logs" ADD CONSTRAINT "vehicle_mileage_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_comment_likes" ADD CONSTRAINT "vizo_comment_likes_comment_id_vizo_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."vizo_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_comment_likes" ADD CONSTRAINT "vizo_comment_likes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_comments" ADD CONSTRAINT "vizo_comments_vizo_id_user_vizos_id_fk" FOREIGN KEY ("vizo_id") REFERENCES "public"."user_vizos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_comments" ADD CONSTRAINT "vizo_comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_likes" ADD CONSTRAINT "vizo_likes_vizo_id_user_vizos_id_fk" FOREIGN KEY ("vizo_id") REFERENCES "public"."user_vizos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vizo_likes" ADD CONSTRAINT "vizo_likes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_ai_chat_messages_user_id" ON "ai_chat_messages" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_ai_chat_messages_created_at" ON "ai_chat_messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_ai_insights_user_id" ON "ai_insights" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_ai_insights_insight_type" ON "ai_insights" USING btree ("insight_type");--> statement-breakpoint
CREATE INDEX "idx_ai_insights_expires_at" ON "ai_insights" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_ai_insights_vehicle_id" ON "ai_insights" USING btree ("vehicle_id");--> statement-breakpoint
CREATE INDEX "idx_car_components_make_model_year" ON "car_components" USING btree ("make","model","year");--> statement-breakpoint
CREATE INDEX "idx_car_components_category" ON "car_components" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_international_parts_manufacturer" ON "international_parts" USING btree ("manufacturer");--> statement-breakpoint
CREATE INDEX "idx_international_parts_category" ON "international_parts" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_international_parts_part_number" ON "international_parts" USING btree ("part_number");--> statement-breakpoint
CREATE INDEX "idx_international_parts_manufacturer_country" ON "international_parts" USING btree ("manufacturer_country");--> statement-breakpoint
CREATE INDEX "idx_maintenance_forecast_user_id" ON "maintenance_forecasts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_maintenance_forecast_vehicle_id" ON "maintenance_forecasts" USING btree ("vehicle_id");--> statement-breakpoint
CREATE INDEX "idx_maintenance_forecast_mileage" ON "maintenance_forecasts" USING btree ("forecast_mileage");--> statement-breakpoint
CREATE INDEX "idx_maintenance_forecast_severity" ON "maintenance_forecasts" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "idx_vehicle_analytics_user_id" ON "vehicle_analytics" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_vehicle_analytics_vehicle_id" ON "vehicle_analytics" USING btree ("vehicle_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_vehicle_analytics_unique" ON "vehicle_analytics" USING btree ("vehicle_id");--> statement-breakpoint
CREATE INDEX "idx_predictive_predictions_user_id" ON "predictive_maintenance_predictions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_predictive_predictions_vehicle_id" ON "predictive_maintenance_predictions" USING btree ("vehicle_id");--> statement-breakpoint
CREATE INDEX "idx_predictive_predictions_severity" ON "predictive_maintenance_predictions" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "idx_predictive_predictions_expires_at" ON "predictive_maintenance_predictions" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");--> statement-breakpoint
CREATE INDEX "idx_system_health_user_id" ON "system_health_scores" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_system_health_vehicle_id" ON "system_health_scores" USING btree ("vehicle_id");--> statement-breakpoint
CREATE INDEX "idx_system_health_system_name" ON "system_health_scores" USING btree ("system_name");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_system_health_unique" ON "system_health_scores" USING btree ("vehicle_id","system_name");--> statement-breakpoint
CREATE INDEX "idx_user_follows_follower_id" ON "user_follows" USING btree ("follower_id");--> statement-breakpoint
CREATE INDEX "idx_user_follows_following_id" ON "user_follows" USING btree ("following_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_user_follows_unique" ON "user_follows" USING btree ("follower_id","following_id");--> statement-breakpoint
CREATE INDEX "idx_user_vizos_user_id" ON "user_vizos" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_user_vizos_created_at" ON "user_vizos" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_vizo_comment_likes_comment_id" ON "vizo_comment_likes" USING btree ("comment_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_comment_likes_user_id" ON "vizo_comment_likes" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_vizo_comment_likes_unique" ON "vizo_comment_likes" USING btree ("comment_id","user_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_comments_vizo_id" ON "vizo_comments" USING btree ("vizo_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_comments_user_id" ON "vizo_comments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_comments_created_at" ON "vizo_comments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_vizo_likes_vizo_id" ON "vizo_likes" USING btree ("vizo_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_likes_user_id" ON "vizo_likes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_vizo_likes_unique" ON "vizo_likes" USING btree ("vizo_id","user_id");