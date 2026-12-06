# SQL Rookie Bootcamp — Real-World E-Commerce Dataset

Welcome to the Data Analytics team! I'm your Senior Data Analyst mentor.

In the real world, nobody hands you clean tables. Data comes from messy CRMs, buggy checkout webhooks, and spreadsheets maintained by five different people. Before you can answer a single executive question, you have to **audit, clean, and model** the raw data.

---

## Your Dataset Files

1. `raw_customers.csv` (76 rows) — Customer CRM export
2. `raw_products.csv` (26 rows) — Product catalog & pricing export
3. `raw_orders.csv` (260 rows) — Order transaction log

> **Rule #1 of Data Analysis:** Never overwrite or edit the `raw_*` tables directly! Always keep raw tables untouched and build cleaned tables (`clean_customers`, `clean_products`, `clean_orders`) using SQL `CREATE TABLE ... AS SELECT ...`.

---

## Step 0: Import into DB Browser for SQLite

1. Open **DB Browser for SQLite**.
2. Click **New Database** -> save it as `ecommerce_bootcamp.db` in this folder.
3. Close the "Edit table definition" popup if it appears (click **Cancel**).
4. Import each CSV:
   - Go to **File -> Import -> Table from CSV file...**
   - Select `raw_customers.csv`.
   - Check **"Column names in first line"**.
   - Keep **Field separator** as `,` and **Quote character** as `"`.
   - Click **OK**.
5. Repeat Step 4 for `raw_products.csv` and `raw_orders.csv`.
6. Click **Write Changes** (top toolbar) to save your database!
7. Switch to the **Execute SQL** tab — this is where you'll work.

---

## Your 4-Phase Curriculum (Work Through One Ticket at a Time)

### Phase 1: Data Profiling & Dirty-Data Audit (Discovery)
Before writing a single cleaning rule, find every bug hiding in the data.
- **Ticket 1.1:** Check row counts and find **exact duplicate IDs** in `raw_orders`, `raw_customers`, and `raw_products`. Also check if any two different `customer_id`s share the same `email`.
- **Ticket 1.2:** Audit categorical columns (`category`, `segment`, `city`, `order_status`, `sales_channel`) using `SELECT DISTINCT` + `COUNT(*)` to spot casing, whitespace, typos, and abbreviations.
- **Ticket 1.3:** Audit numeric & text-formatted columns (`unit_price`, `unit_cost`, `quantity`, `discount`, `reported_total`). Find currency symbols (`$`, `USD`), negative values, zeros, `N/A`s, and extreme outliers.
- **Ticket 1.4:** Audit date formats (`signup_date`, `order_date`) and check for blank or impossible future dates.
- **Ticket 1.5:** Check **referential integrity** using `LEFT JOIN`: Are there any orders whose `customer_id` doesn't exist in `raw_customers`, or whose `product_id` doesn't exist in `raw_products`?

### Phase 2: Data Preprocessing & Cleaning (Build Staging Tables)
Create `clean_products`, `clean_customers`, and `clean_orders` using SQL (`TRIM`, `LOWER`/`UPPER`, `REPLACE`, `CASE WHEN`, `CAST`, `SUBSTR`, `ROW_NUMBER()`).
- **Ticket 2.1 (`clean_products`):** Deduplicate `product_id`, trim names, standardize `category` into 4 clean categories (`Electronics`, `Office Furniture`, `Home & Kitchen`, `Accessories`), strip `$`/`USD`/`,` from prices and cast to `REAL`, and flag or handle invalid prices (`<= 0`) and missing costs.
- **Ticket 2.2 (`clean_customers`):** Deduplicate exact duplicates (and decide how to handle same-email duplicates), standardize `city` (e.g., `NYC` -> `New York`, `SF` -> `San Francisco`), standardize `segment` (`Consumer`, `SMB`, `Enterprise`, `Unknown`), normalize missing emails (`""`, `N/A`, `unknown` -> `NULL`), and parse mixed `signup_date` formats into ISO `YYYY-MM-DD`.
- **Ticket 2.3 (`clean_orders`):** Deduplicate webhook duplicates (`order_id`), standardize `order_status` (`Completed`, `Cancelled`, `Returned`, `Pending`) and `sales_channel` (`Web`, `Mobile App`, `Sales Rep`, `Unknown`), parse `discount` into a clean decimal (`0.0` to `0.20`), standardize `order_date` into `YYYY-MM-DD`, quarantine/flag bad rows (orphan IDs, negative/zero/999 quantities, future dates), and **recalculate true `net_revenue`** from `quantity * unit_price * (1 - discount)` instead of blindly trusting `reported_total`.

### Phase 3: Business Analysis & KPIs (Stakeholder Questions)
Using your `clean_*` tables, answer the VP of Sales:
- **Ticket 3.1:** What is our **Total Net Revenue**, **Gross Profit**, and **Profit Margin %** for `Completed` orders only?
- **Ticket 3.2:** Break down revenue and order count by **Customer Segment** and **Sales Channel**. Which segment has the highest Average Order Value (AOV)?
- **Ticket 3.3:** Which **Top 5 Products** generate the most gross profit, and which products have the highest **return/cancellation rate**?
- **Ticket 3.4:** How much revenue discrepancy existed between `reported_total` and our recalculated `net_revenue`?

### Phase 4: Senior-Level SQL (CTEs & Window Functions)
- **Ticket 4.1:** Calculate **Monthly Revenue** and **Month-over-Month (MoM) Growth %** using a CTE and `LAG()`.
- **Ticket 4.2:** Rank the **Top 3 Customers by lifetime spend within each Segment** using `DENSE_RANK() OVER (PARTITION BY ...)`.
- **Ticket 4.3:** Calculate a **Running Total (Cumulative Revenue)** by month.

---

## How to Learn With Me
1. Run your query in **DB Browser for SQLite**.
2. Paste your SQL query + what you saw in the output back into our chat.
3. I'll review it like a real Senior Analyst — pointing out edge cases, SQLite quirks, and cleaner patterns without spoiling the next step!
