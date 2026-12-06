-- ============================================================================
-- PHASE 4: SENIOR-LEVEL SQL — CTEs & WINDOW FUNCTIONS (Tickets 4.1 – 4.3)
-- ============================================================================

-- Tickets 4.1 & 4.3: Monthly Revenue, MoM Growth % & Cumulative Running Total
WITH monthly_sales AS (
    SELECT
        SUBSTR(order_date, 1, 7) AS order_month,
        COUNT(order_id) AS completed_orders,
        ROUND(SUM(calc_net_revenue), 2) AS monthly_revenue
    FROM clean_orders
    WHERE data_quality_flag = 'VALID'
      AND order_status = 'Completed'
    GROUP BY SUBSTR(order_date, 1, 7)
)
SELECT
    order_month,
    completed_orders,
    monthly_revenue,
    LAG(monthly_revenue) OVER (ORDER BY order_month) AS prev_month_revenue,
    ROUND(
        ((monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY order_month))
        / NULLIF(LAG(monthly_revenue) OVER (ORDER BY order_month), 0)) * 100.0, 2
    ) AS mom_growth_pct,
    ROUND(
        SUM(monthly_revenue) OVER (
            ORDER BY order_month
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ), 2
    ) AS cumulative_revenue
FROM monthly_sales
ORDER BY order_month;

-- Ticket 4.2: Top 3 Customers by Lifetime Spend Within Each Segment (Entity Resolved)
WITH customer_spend AS (
    SELECT
        o.canonical_customer_id,
        c.full_name,
        c.segment,
        COUNT(o.order_id) AS total_orders,
        ROUND(SUM(o.calc_net_revenue), 2) AS total_spend
    FROM clean_orders o
    JOIN clean_customers c ON c.customer_id = o.canonical_customer_id
    WHERE o.data_quality_flag = 'VALID'
      AND o.order_status = 'Completed'
    GROUP BY o.canonical_customer_id, c.full_name, c.segment
),
ranked_customers AS (
    SELECT
        segment, canonical_customer_id, full_name, total_orders, total_spend,
        DENSE_RANK() OVER (PARTITION BY segment ORDER BY total_spend DESC) AS spend_rank
    FROM customer_spend
)
SELECT segment, spend_rank, canonical_customer_id, full_name, total_orders, total_spend
FROM ranked_customers
WHERE spend_rank <= 3
ORDER BY segment, spend_rank, total_spend DESC;
