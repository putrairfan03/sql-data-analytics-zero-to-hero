-- ============================================================================
-- PHASE 2: DATA CLEANING & STAGING TABLES (Tickets 2.1 – 2.3)
-- Golden Rule: Never modify raw_* tables directly!
-- ============================================================================

-- Ticket 2.1: Build clean_products (25 unique rows)
DROP TABLE IF EXISTS clean_products;

CREATE TABLE clean_products AS
WITH cleaned_raw AS (
    SELECT
        TRIM(product_id) AS product_id,
        TRIM(product_name) AS product_name,
        CASE
            WHEN LOWER(TRIM(category)) IN ('electronics', 'elec.') THEN 'Electronics'
            WHEN LOWER(TRIM(category)) IN ('office furniture', 'office') THEN 'Office Furniture'
            WHEN LOWER(TRIM(category)) IN ('home & kitchen', 'home and kitchen') THEN 'Home & Kitchen'
            WHEN LOWER(TRIM(category)) = 'accessories' THEN 'Accessories'
            ELSE 'Other'
        END AS category,
        CAST(TRIM(REPLACE(REPLACE(REPLACE(unit_price, '$', ''), 'USD', ''), ',', '')) AS REAL) AS clean_price,
        CASE
            WHEN unit_cost IS NULL OR TRIM(unit_cost) = '' OR UPPER(TRIM(unit_cost)) = 'N/A' THEN NULL
            ELSE CAST(TRIM(REPLACE(REPLACE(REPLACE(unit_cost, '$', ''), 'USD', ''), ',', '')) AS REAL)
        END AS clean_cost,
        ROW_NUMBER() OVER (
            PARTITION BY TRIM(product_id)
            ORDER BY CASE WHEN unit_price LIKE '%$%' THEN 2 ELSE 1 END
        ) AS rn
    FROM raw_products
)
SELECT
    product_id,
    product_name,
    category,
    clean_price AS unit_price,
    clean_cost  AS unit_cost,
    CASE
        WHEN clean_price IS NULL OR clean_price <= 0 THEN 'INVALID_PRICE'
        ELSE 'OK'
    END AS price_data_flag
FROM cleaned_raw
WHERE rn = 1
ORDER BY product_id;

-- Ticket 2.2: Build clean_customers (72 unique rows + Entity Resolution)
DROP TABLE IF EXISTS clean_customers;

CREATE TABLE clean_customers AS
WITH base_clean AS (
    SELECT
        TRIM(customer_id) AS customer_id,
        TRIM(REPLACE(REPLACE(REPLACE(full_name, '    ', ' '), '   ', ' '), '  ', ' ')) AS cleaned_spaces_name,
        CASE
            WHEN email IS NULL OR TRIM(email) = ''
                 OR LOWER(TRIM(email)) IN ('n/a', 'unknown', 'null') THEN NULL
            ELSE LOWER(TRIM(email))
        END AS clean_email,
        CASE
            WHEN LOWER(TRIM(city)) IN ('new york', 'nyc') THEN 'New York'
            WHEN LOWER(TRIM(city)) IN ('san francisco', 'sf') THEN 'San Francisco'
            WHEN LOWER(TRIM(city)) = 'austin'  THEN 'Austin'
            WHEN LOWER(TRIM(city)) = 'boston'  THEN 'Boston'
            WHEN LOWER(TRIM(city)) = 'chicago' THEN 'Chicago'
            WHEN LOWER(TRIM(city)) = 'seattle' THEN 'Seattle'
            WHEN LOWER(TRIM(city)) = 'miami'   THEN 'Miami'
            WHEN LOWER(TRIM(city)) = 'denver'  THEN 'Denver'
            WHEN LOWER(TRIM(city)) = 'atlanta' THEN 'Atlanta'
            ELSE 'Unknown'
        END AS clean_city,
        CASE
            WHEN LOWER(TRIM(segment)) = 'consumer' THEN 'Consumer'
            WHEN LOWER(TRIM(segment)) IN ('smb', 'small business') THEN 'SMB'
            WHEN LOWER(TRIM(segment)) IN ('enterprise', 'ent.') THEN 'Enterprise'
            ELSE 'Unknown'
        END AS clean_segment,
        CASE
            WHEN signup_date IS NULL OR TRIM(signup_date) = '' THEN NULL
            WHEN TRIM(signup_date) GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' THEN TRIM(signup_date)
            WHEN TRIM(signup_date) GLOB '[0-9][0-9][0-9][0-9]/[0-9][0-9]/[0-9][0-9]' THEN REPLACE(TRIM(signup_date), '/', '-')
            WHEN TRIM(signup_date) GLOB '[0-9][0-9]/[0-9][0-9]/[0-9][0-9][0-9][0-9]'
                THEN SUBSTR(TRIM(signup_date), 7, 4) || '-' || SUBSTR(TRIM(signup_date), 1, 2) || '-' || SUBSTR(TRIM(signup_date), 4, 2)
            WHEN TRIM(signup_date) GLOB '[0-9][0-9]-[A-Za-z][A-Za-z][A-Za-z]-[0-9][0-9][0-9][0-9]'
                THEN SUBSTR(TRIM(signup_date), 8, 4) || '-' ||
                     CASE LOWER(SUBSTR(TRIM(signup_date), 4, 3))
                         WHEN 'jan' THEN '01' WHEN 'feb' THEN '02' WHEN 'mar' THEN '03'
                         WHEN 'apr' THEN '04' WHEN 'may' THEN '05' WHEN 'jun' THEN '06'
                         WHEN 'jul' THEN '07' WHEN 'aug' THEN '08' WHEN 'sep' THEN '09'
                         WHEN 'oct' THEN '10' WHEN 'nov' THEN '11' WHEN 'dec' THEN '12'
                     END || '-' || SUBSTR(TRIM(signup_date), 1, 2)
            ELSE NULL
        END AS clean_signup_date,
        ROW_NUMBER() OVER (
            PARTITION BY TRIM(customer_id)
            ORDER BY CASE WHEN email IS NOT NULL AND TRIM(email) != '' THEN 1 ELSE 2 END,
                     CASE WHEN city  IS NOT NULL AND TRIM(city)  != '' THEN 1 ELSE 2 END
        ) AS rn
    FROM raw_customers
),
deduped AS (
    SELECT
        customer_id,
        UPPER(SUBSTR(cleaned_spaces_name, 1, 1)) ||
        LOWER(SUBSTR(cleaned_spaces_name, 2, INSTR(cleaned_spaces_name || ' ', ' ') - 2)) ||
        CASE
            WHEN INSTR(cleaned_spaces_name, ' ') > 0 THEN
                ' ' || UPPER(SUBSTR(cleaned_spaces_name, INSTR(cleaned_spaces_name, ' ') + 1, 1)) ||
                LOWER(SUBSTR(cleaned_spaces_name, INSTR(cleaned_spaces_name, ' ') + 2))
            ELSE ''
        END AS full_name,
        clean_email AS email, clean_city AS city, clean_segment AS segment, clean_signup_date AS signup_date
    FROM base_clean
    WHERE rn = 1
)
SELECT
    customer_id,
    CASE WHEN email IS NOT NULL THEN MIN(customer_id) OVER (PARTITION BY email)
         ELSE customer_id END AS canonical_customer_id,
    full_name, email, city, segment, signup_date
FROM deduped
ORDER BY customer_id;

-- Ticket 2.3: Build clean_orders (250 unique rows + Quarantine Flags)
DROP TABLE IF EXISTS clean_orders;

CREATE TABLE clean_orders AS
WITH deduped_orders AS (
    SELECT
        TRIM(order_id) AS order_id,
        TRIM(customer_id) AS customer_id,
        TRIM(product_id) AS product_id,
        CASE
            WHEN order_date IS NULL OR TRIM(order_date) = '' THEN NULL
            WHEN TRIM(order_date) GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' THEN TRIM(order_date)
            WHEN TRIM(order_date) GLOB '[0-9][0-9][0-9][0-9]/[0-9][0-9]/[0-9][0-9]' THEN REPLACE(TRIM(order_date), '/', '-')
            WHEN TRIM(order_date) GLOB '[0-9][0-9]/[0-9][0-9]/[0-9][0-9][0-9][0-9]'
                THEN SUBSTR(TRIM(order_date), 7, 4) || '-' || SUBSTR(TRIM(order_date), 1, 2) || '-' || SUBSTR(TRIM(order_date), 4, 2)
            WHEN TRIM(order_date) GLOB '[0-9][0-9]-[A-Za-z][A-Za-z][A-Za-z]-[0-9][0-9][0-9][0-9]'
                THEN SUBSTR(TRIM(order_date), 8, 4) || '-' ||
                     CASE LOWER(SUBSTR(TRIM(order_date), 4, 3))
                         WHEN 'jan' THEN '01' WHEN 'feb' THEN '02' WHEN 'mar' THEN '03'
                         WHEN 'apr' THEN '04' WHEN 'may' THEN '05' WHEN 'jun' THEN '06'
                         WHEN 'jul' THEN '07' WHEN 'aug' THEN '08' WHEN 'sep' THEN '09'
                         WHEN 'oct' THEN '10' WHEN 'nov' THEN '11' WHEN 'dec' THEN '12'
                     END || '-' || SUBSTR(TRIM(order_date), 1, 2)
            ELSE NULL
        END AS clean_order_date,
        CASE
            WHEN LOWER(TRIM(order_status)) IN ('completed', 'complete') THEN 'Completed'
            WHEN LOWER(TRIM(order_status)) IN ('cancelled', 'canceled') THEN 'Cancelled'
            WHEN LOWER(TRIM(order_status)) IN ('returned', 'refunded') THEN 'Returned'
            WHEN LOWER(TRIM(order_status)) = 'pending' THEN 'Pending'
            ELSE 'Unknown'
        END AS clean_order_status,
        CASE
            WHEN LOWER(TRIM(sales_channel)) IN ('web', 'website') THEN 'Web'
            WHEN LOWER(TRIM(sales_channel)) IN ('mobile', 'app', 'mobile app') THEN 'Mobile App'
            WHEN LOWER(TRIM(sales_channel)) IN ('sales rep', 'b2b sales') THEN 'Sales Rep'
            ELSE 'Unknown'
        END AS clean_sales_channel,
        CAST(TRIM(quantity) AS INTEGER) AS clean_quantity,
        CASE
            WHEN discount IS NULL OR LOWER(TRIM(discount)) IN ('0', '0%', 'none', '') THEN 0.0
            WHEN TRIM(discount) = '10' THEN 0.10
            WHEN TRIM(discount) LIKE '%\%%' ESCAPE '\' THEN CAST(REPLACE(TRIM(discount), '%', '') AS REAL) / 100.0
            ELSE CAST(TRIM(discount) AS REAL)
        END AS discount_rate,
        CASE
            WHEN reported_total IS NULL OR TRIM(CAST(reported_total AS TEXT)) = '' THEN NULL
            ELSE CAST(TRIM(REPLACE(REPLACE(CAST(reported_total AS TEXT), '$', ''), ',', '')) AS REAL)
        END AS clean_reported_total,
        ROW_NUMBER() OVER (
            PARTITION BY TRIM(order_id)
            ORDER BY CASE WHEN reported_total IS NOT NULL AND TRIM(CAST(reported_total AS TEXT)) != '' THEN 1 ELSE 2 END,
                     CASE WHEN order_date     IS NOT NULL AND TRIM(order_date) != '' THEN 1 ELSE 2 END
        ) AS rn
    FROM raw_orders
)
SELECT
    o.order_id, o.customer_id, c.canonical_customer_id, o.product_id,
    o.clean_order_date AS order_date, o.clean_order_status AS order_status,
    o.clean_sales_channel AS sales_channel, o.clean_quantity AS quantity,
    p.unit_price, p.unit_cost, o.discount_rate, o.clean_reported_total AS reported_total,
    CASE
        WHEN o.clean_quantity > 0 AND o.clean_quantity <= 50 AND p.price_data_flag = 'OK'
        THEN ROUND(o.clean_quantity * p.unit_price * (1.0 - o.discount_rate), 2)
        ELSE NULL
    END AS calc_net_revenue,
    CASE
        WHEN c.customer_id IS NULL THEN 'ORPHAN_CUSTOMER'
        WHEN p.product_id  IS NULL THEN 'ORPHAN_PRODUCT'
        WHEN o.clean_quantity <= 0 OR o.clean_quantity > 50 THEN 'INVALID_QUANTITY'
        WHEN o.clean_order_date IS NULL THEN 'MISSING_DATE'
        WHEN o.clean_order_date > '2026-12-31' THEN 'FUTURE_DATE'
        WHEN p.price_data_flag != 'OK' THEN 'INVALID_PRODUCT_PRICE'
        ELSE 'VALID'
    END AS data_quality_flag
FROM deduped_orders o
LEFT JOIN clean_customers c ON o.customer_id = c.customer_id
LEFT JOIN clean_products  p ON o.product_id  = p.product_id
WHERE o.rn = 1
ORDER BY o.order_id;
