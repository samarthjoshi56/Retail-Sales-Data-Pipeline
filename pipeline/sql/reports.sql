-- Daily sales by store
SELECT order_date, store_id, order_count, units_sold, gross_sales
FROM daily_sales_summary
ORDER BY order_date DESC, gross_sales DESC;

-- Monthly sales totals
SELECT DATE_TRUNC('month', order_date)::date AS sales_month,
       COUNT(*) AS order_count,
       SUM(quantity) AS units_sold,
       SUM(revenue) AS gross_sales
FROM sales
GROUP BY 1
ORDER BY 1 DESC;

-- Basic data quality checks
SELECT
  COUNT(*) FILTER (WHERE order_id IS NULL) AS missing_order_ids,
  COUNT(*) FILTER (WHERE quantity <= 0) AS invalid_quantities,
  COUNT(*) FILTER (WHERE unit_price < 0) AS negative_prices
FROM sales;
