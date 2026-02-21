/*
  # Add Crop Monitoring with Image Recognition

  ## New Tables

  ### 1. crop_images
  - `id` (uuid, primary key) - Image record ID
  - `user_id` (uuid, references profiles) - Image owner
  - `plant_id` (uuid, references plant_monitoring) - Associated plant
  - `image_url` (text) - URL to uploaded image
  - `analysis_results` (jsonb) - AI analysis results
  - `disease_detected` (text) - Disease name if detected
  - `health_score` (integer) - Plant health percentage (0-100)
  - `recommendations` (text) - Treatment recommendations
  - `created_at` (timestamptz) - Upload timestamp

  ### 2. order_analytics
  - `id` (uuid, primary key) - Analytics record ID
  - `user_id` (uuid, references profiles) - Customer
  - `order_id` (uuid, references orders) - Related order
  - `total_spent` (numeric) - Cumulative spending
  - `order_count` (integer) - Total orders placed
  - `average_order_value` (numeric) - Average order value
  - `last_order_date` (timestamptz) - Last purchase date
  - `updated_at` (timestamptz) - Last update

  ### 3. language_preferences
  - `id` (uuid, primary key) - Preference record ID
  - `user_id` (uuid, references profiles) - User
  - `language_code` (text) - Language code (en, hi, ta, te, ka, ml, gu, bn)
  - `created_at` (timestamptz) - When preference was set
*/

CREATE TABLE IF NOT EXISTS crop_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plant_id uuid REFERENCES plant_monitoring(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  analysis_results jsonb,
  disease_detected text,
  health_score integer CHECK (health_score >= 0 AND health_score <= 100),
  recommendations text,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS order_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  total_spent numeric(12,2) DEFAULT 0 NOT NULL,
  order_count integer DEFAULT 0 NOT NULL,
  average_order_value numeric(10,2) DEFAULT 0 NOT NULL,
  last_order_date timestamptz,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

CREATE TABLE IF NOT EXISTS language_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  language_code text DEFAULT 'en' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

ALTER TABLE crop_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE language_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own crop images"
  ON crop_images FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can upload crop images"
  ON crop_images FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own crop images"
  ON crop_images FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own crop images"
  ON crop_images FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own analytics"
  ON order_analytics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analytics"
  ON order_analytics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analytics"
  ON order_analytics FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own language preference"
  ON language_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own language preference"
  ON language_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own language preference"
  ON language_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_crop_images_user_id ON crop_images(user_id);
CREATE INDEX IF NOT EXISTS idx_crop_images_plant_id ON crop_images(plant_id);
CREATE INDEX IF NOT EXISTS idx_order_analytics_user_id ON order_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_language_preferences_user_id ON language_preferences(user_id);