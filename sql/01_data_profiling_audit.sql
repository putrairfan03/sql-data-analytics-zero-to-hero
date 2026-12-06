-- ============================================================================
-- PHASE 1: DATA PROFILING & AUDITING (Tickets 1.1 – 1.5)
-- Database: ecommerce_bootcamp.db (DB Browser for SQLite)
-- ============================================================================

-- Ticket 1.1: Row counts across all raw tables
SELECT 'raw_customers' AS table_name, COUNT(*) AS row_count FROM raw_customers
UNION ALL
SELECT 'raw_products',  COUNT(*) FROM raw_products
UNION ALL
SELECT 'raw_orders',    COUNT(*) FROM raw_orders;

-- Ticket 1.1: Duplicate Primary Keys
SELECT product_id, COUNT(*) AS occurrences FROM raw_products GROUP BY product_id HAVING COUNT(*) > 1;
SELECT customer_id, COUNT(*) AS occurrences FROM raw_customers GROUP BY customer_id HAVING COUNT(*) > 1;
SELECT order_id, COUNT(*) AS occurrences FROM raw_orders GROUP BY order_id HAVING COUNT(*) > 1;

-- Ticket 1.1: Hidden CRM email duplicates (same email, different customer_id)
SELECT
    LOWER(TRIM(email)) AS normalized_email,
    COUNT(DISTINCT customer_id) AS distinct_ids,
    GROUP_CONCAT(DISTINCT customer_id) AS customer_ids
FROM raw_customers
WHERE email IS NOT NULL
  AND LOWER(TRIM(email)) NOT IN ('', 'n/a', 'unknown')
GROUP BY LOWER(TRIM(email))
HAVING COUNT(DISTINCT customer_id) > 1;

-- Ticket 1.2: Categorical & visual whitespace audit
SELECT '|' || category || '|' AS visual_check, COUNT(*) AS row_count
FROM raw_products
GROUP BY category
ORDER BY row_count DESC;

SELECT order_status, COUNT(*) AS row_count
FROM raw_orders
GROUP BY order_status
ORDER BY row_count DESC;

-- Ticket 1.3: Numeric storage types & anomalies
SELECT product_id, unit_price, typeof(unit_price) AS price_type,
       unit_cost, typeof(unit_cost) AS cost_type
FROM raw_products
WHERE unit_price LIKE '%$%' OR unit_price LIKE '%USD%'
   OR CAST(unit_price AS REAL) <= 0
   OR unit_cost IS NULL OR UPPER(TRIM(unit_cost)) = 'N/A';

SELECT order_id, quantity, order_status
FROM raw_orders
WHERE CAST(quantity AS INTEGER) <= 0 OR CAST(quantity AS INTEGER) > 50;

-- Ticket 1.3: Cross-check ambiguous discount '10' (10% vs $10)
SELECT order_id, product_id, quantity, discount, reported_total
FROM raw_orders
WHERE order_id = 'ORD-10069';

-- Ticket 1.4: Date format patterns & future-date check
SELECT
    CASE
        WHEN order_date IS NULL OR TRIM(order_date) = '' THEN 'NULL / Blank'
        WHEN TRIM(order_date) GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' THEN 'YYYY-MM-DD'
        WHEN TRIM(order_date) GLOB '[0-9][0-9][0-9][0-9]/[0-9][0-9]/[0-9][0-9]' THEN 'YYYY/MM/DD'
        WHEN TRIM(order_date) GLOB '[0-9][0-9]/[0-9][0-9]/[0-9][0-9][0-9][0-9]' THEN 'MM/DD/YYYY'
        WHEN TRIM(order_date) GLOB '[0-9][0-9]-[A-Za-z][A-Za-z][A-Za-z]-[0-9][0-9][0-9][0-9]' THEN 'DD-Mon-YYYY'
        ELSE 'Other'
    END AS date_format,
    COUNT(*) AS row_count
FROM raw_orders
GROUP BY date_format;

SELECT order_id, order_date FROM raw_orders WHERE order_date LIKE '2099%';

-- Ticket 1.5: Referential integrity (Orphaned Keys via LEFT JOIN)
SELECT
    o.order_id,
    o.customer_id,
    CASE WHEN c.customer_id IS NULL THEN 'MISSING CUSTOMER' ELSE 'OK' END AS status_customer,
    o.product_id,
    CASE WHEN p.product_id IS NULL THEN 'MISSING PRODUCT' ELSE 'OK' END AS status_product
FROM raw_orders o
LEFT JOIN raw_customers c ON TRIM(o.customer_id) = TRIM(c.customer_id)
LEFT JOIN raw_products  p ON TRIM(o.product_id)  = TRIM(p.product_id)
WHERE c.customer_id IS NULL OR p.product_id IS NULL;
