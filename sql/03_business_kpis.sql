-- ============================================================================
-- PHASE 3: BUSINESS ANALYSIS & VP OF SALES FINANCIAL KPIs (Tickets 3.1 – 3.4)
-- ============================================================================

-- Ticket 3.1: Executive P&L Snapshot (VALID + Completed)
SELECT
    COUNT(order_id) AS total_completed_orders,
    SUM(quantity)   AS total_units_sold,
    ROUND(SUM(calc_net_revenue), 2) AS total_net_revenue,
    ROUND(SUM(quantity * COALESCE(unit_cost, 0)), 2) AS total_cogs,
    ROUND(SUM(calc_net_revenue) - SUM(quantity * COALESCE(unit_cost, 0)), 2) AS gross_profit,
    ROUND(
        ((SUM(calc_net_revenue) - SUM(quantity * COALESCE(unit_cost, 0)))
        / SUM(calc_net_revenue)) * 100.0, 2
    ) AS gross_margin_pct
FROM clean_orders
WHERE data_quality_flag = 'VALID'
  AND order_status = 'Completed';

-- Ticket 3.2: Breakdown by Customer Segment
SELECT
    c.segment,
    COUNT(o.order_id) AS total_orders,
    ROUND(SUM(o.calc_net_revenue), 2) AS total_net_revenue,
    ROUND(AVG(o.calc_net_revenue), 2) AS avg_order_value
FROM clean_orders o
JOIN clean_customers c ON o.customer_id = c.customer_id
WHERE o.data_quality_flag = 'VALID' AND o.order_status = 'Completed'
GROUP BY c.segment
ORDER BY avg_order_value DESC;

-- Ticket 3.2: Breakdown by Sales Channel
SELECT
    sales_channel,
    COUNT(order_id) AS total_orders,
    ROUND(SUM(calc_net_revenue), 2) AS total_net_revenue,
    ROUND(AVG(calc_net_revenue), 2) AS avg_order_value
FROM clean_orders
WHERE data_quality_flag = 'VALID' AND order_status = 'Completed'
GROUP BY sales_channel
ORDER BY total_net_revenue DESC;

-- Ticket 3.3: Top 5 Products by Gross Profit (known unit_cost only)
SELECT
    p.product_id, p.product_name, p.category,
    SUM(o.quantity) AS units_sold,
    ROUND(SUM(o.calc_net_revenue), 2) AS net_revenue,
    ROUND(SUM(o.calc_net_revenue - (o.quantity * o.unit_cost)), 2) AS gross_profit
FROM clean_orders o
JOIN clean_products p ON o.product_id = p.product_id
WHERE o.data_quality_flag = 'VALID'
  AND o.order_status = 'Completed'
  AND o.unit_cost IS NOT NULL
GROUP BY p.product_id, p.product_name, p.category
ORDER BY gross_profit DESC
LIMIT 5;

-- Ticket 3.3: Highest Return & Cancellation Risk Rate (Pending excluded, >= 5 orders)
SELECT
    p.product_id, p.product_name, p.category,
    COUNT(*) AS finalized_orders,
    SUM(CASE WHEN o.order_status IN ('Cancelled', 'Returned') THEN 1 ELSE 0 END) AS cancel_return_count,
    ROUND(
        (SUM(CASE WHEN o.order_status IN ('Cancelled', 'Returned') THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100.0, 2
    ) AS cancel_return_rate_pct
FROM clean_orders o
JOIN clean_products p ON o.product_id = p.product_id
WHERE o.data_quality_flag = 'VALID' AND o.order_status != 'Pending'
GROUP BY p.product_id, p.product_name, p.category
HAVING COUNT(*) >= 5
ORDER BY cancel_return_rate_pct DESC, finalized_orders DESC;

-- Ticket 3.4: Discrepancy Audit (reported_total vs calc_net_revenue)
SELECT
    order_id, quantity, unit_price, discount_rate,
    reported_total, calc_net_revenue,
    ROUND(reported_total - calc_net_revenue, 2) AS dollar_diff
FROM clean_orders
WHERE data_quality_flag = 'VALID'
  AND reported_total IS NOT NULL
  AND ABS(reported_total - calc_net_revenue) > 0.01;
