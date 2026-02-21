/*
  # Advanced Database Features and Analytics

  ## Views and Functions for Enhanced Analytics

  This migration adds:
  1. View for user statistics
  2. View for product analytics
  3. Function to update order analytics
  4. Function to get crop health summary
*/

CREATE OR REPLACE VIEW user_statistics AS
SELECT
  p.id as user_id,
  p.email,
  p.full_name,
  COUNT(DISTINCT o.id) as total_orders,
  COUNT(DISTINCT pm.id) as total_plants,
  COUNT(DISTINCT ci.id) as total_crop_images,
  COALESCE(SUM(o.total_amount), 0) as total_spent,
  COALESCE(AVG(o.total_amount), 0) as average_order_value,
  MAX(o.created_at) as last_order_date,
  p.created_at as account_created_at
FROM profiles p
LEFT JOIN orders o ON p.id = o.user_id AND o.payment_status = 'completed'
LEFT JOIN plant_monitoring pm ON p.id = pm.user_id
LEFT JOIN crop_images ci ON p.id = ci.user_id
GROUP BY p.id, p.email, p.full_name, p.created_at;

CREATE OR REPLACE VIEW product_analytics AS
SELECT
  pr.id as product_id,
  pr.name,
  pr.category,
  pr.price,
  pr.stock,
  COUNT(DISTINCT oi.id) as times_ordered,
  COUNT(DISTINCT oi.order_id) as number_of_orders,
  COALESCE(SUM(oi.quantity), 0) as total_quantity_sold,
  COALESCE(SUM(oi.price * oi.quantity), 0) as total_revenue,
  COALESCE(AVG(oi.price), 0) as average_price_sold,
  pr.updated_at as last_updated
FROM products pr
LEFT JOIN order_items oi ON pr.id = oi.product_id
GROUP BY pr.id, pr.name, pr.category, pr.price, pr.stock, pr.updated_at;

CREATE OR REPLACE VIEW crop_health_summary AS
SELECT
  ci.user_id,
  COUNT(DISTINCT ci.id) as total_analyses,
  AVG(ci.health_score) as average_health_score,
  MIN(ci.health_score) as lowest_health_score,
  MAX(ci.health_score) as highest_health_score,
  COUNT(CASE WHEN ci.disease_detected IS NOT NULL THEN 1 END) as issues_detected,
  MAX(ci.created_at) as last_analysis_date
FROM crop_images ci
GROUP BY ci.user_id;

CREATE OR REPLACE VIEW order_summary AS
SELECT
  DATE(o.created_at) as order_date,
  COUNT(DISTINCT o.id) as orders_placed,
  COUNT(DISTINCT o.user_id) as unique_customers,
  SUM(o.total_amount) as daily_revenue,
  AVG(o.total_amount) as average_order_value,
  COUNT(CASE WHEN o.status = 'delivered' THEN 1 END) as delivered_orders,
  COUNT(CASE WHEN o.status = 'shipped' THEN 1 END) as shipped_orders,
  COUNT(CASE WHEN o.status = 'processing' THEN 1 END) as processing_orders
FROM orders o
WHERE o.payment_status = 'completed'
GROUP BY DATE(o.created_at);

CREATE OR REPLACE FUNCTION get_user_dashboard_stats(user_id uuid)
RETURNS TABLE (
  total_orders integer,
  total_spent numeric,
  average_order_value numeric,
  plants_monitored integer,
  healthy_crops integer,
  total_analyses integer,
  last_order_date timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(COUNT(DISTINCT o.id), 0)::integer,
    COALESCE(SUM(o.total_amount), 0)::numeric,
    COALESCE(AVG(o.total_amount), 0)::numeric,
    COALESCE(COUNT(DISTINCT pm.id), 0)::integer,
    COALESCE(COUNT(DISTINCT CASE WHEN ci.health_score >= 70 THEN ci.id END), 0)::integer,
    COALESCE(COUNT(DISTINCT ci.id), 0)::integer,
    MAX(o.created_at)
  FROM orders o
  FULL OUTER JOIN plant_monitoring pm ON o.user_id = pm.user_id
  FULL OUTER JOIN crop_images ci ON pm.user_id = ci.user_id
  WHERE o.user_id = $1 OR pm.user_id = $1 OR ci.user_id = $1;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_order_analytics()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    INSERT INTO order_analytics (user_id, order_id, total_spent, order_count, average_order_value, last_order_date)
    SELECT
      NEW.user_id,
      NEW.id,
      COALESCE(SUM(o.total_amount), 0),
      COALESCE(COUNT(o.id), 0),
      COALESCE(AVG(o.total_amount), 0),
      MAX(o.created_at)
    FROM orders o
    WHERE o.user_id = NEW.user_id AND o.payment_status = 'completed'
    ON CONFLICT (user_id) DO UPDATE SET
      total_spent = COALESCE((SELECT SUM(o.total_amount) FROM orders o WHERE o.user_id = NEW.user_id AND o.payment_status = 'completed'), 0),
      order_count = COALESCE((SELECT COUNT(o.id) FROM orders o WHERE o.user_id = NEW.user_id AND o.payment_status = 'completed'), 0),
      average_order_value = COALESCE((SELECT AVG(o.total_amount) FROM orders o WHERE o.user_id = NEW.user_id AND o.payment_status = 'completed'), 0),
      last_order_date = (SELECT MAX(o.created_at) FROM orders o WHERE o.user_id = NEW.user_id AND o.payment_status = 'completed'),
      updated_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER order_analytics_trigger
AFTER INSERT OR UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_order_analytics();

CREATE INDEX IF NOT EXISTS idx_orders_user_payment ON orders(user_id, payment_status);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_crop_images_health ON crop_images(health_score);
CREATE INDEX IF NOT EXISTS idx_plant_monitoring_created ON plant_monitoring(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);