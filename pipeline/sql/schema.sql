CREATE TABLE IF NOT EXISTS sales (
    order_id TEXT PRIMARY KEY,
    order_date DATE NOT NULL,
    store_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    revenue NUMERIC(14, 2) NOT NULL CHECK (revenue >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sales_order_date ON sales (order_date);
CREATE INDEX IF NOT EXISTS idx_sales_store_date ON sales (store_id, order_date);

CREATE OR REPLACE VIEW daily_sales_summary AS
SELECT order_date, store_id, COUNT(*) AS order_count,
       SUM(quantity) AS units_sold, SUM(revenue) AS gross_sales
FROM sales
GROUP BY order_date, store_id;
