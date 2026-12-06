# 📘 Zero to Hero: Practical SQL Data Analytics
### *From Messy Data to Executive Dashboards (DB Browser for SQLite)*

> **Author:** Putra Nurizz Irfan bin Safnirizal  
> **Level:** Beginner to Intermediate • 100% Hands-On • Free Community Workbook  
> **Tools:** SQL (SQLite), DB Browser for SQLite, Remotion (Promo Video)

---

## 🎯 Project Overview

Most SQL tutorials give you spotless 10-row tables that never exist in real companies. This end-to-end **SQL Data Analytics Bootcamp & Hands-On Workbook** uses an intentionally messy 3-table e-commerce dataset (`raw_customers.csv`, `raw_products.csv`, `raw_orders.csv`) to walk through the exact **4-phase workflow** senior data analysts use on the job:

1. **Phase 1 — Data Profiling & Auditing (`Tickets 1.1 – 1.5`)**
   - Row counts, duplicate primary keys (`P002`, 4 customer IDs, 10 double-logged webhook orders), and hidden CRM email duplicates (`GROUP_CONCAT`)
   - Surviving the **SQLite TEXT Storage Trap** (`$149.99`, `USD 299.99`, `N/A` silently evaluating to `0` in `SUM()`)
   - Resolving ambiguous discounts (`'10'` = 10% via `ORD-10069` math verification)
   - Catching the **String-Sorting Date Trap** (`ORD-10045` at `2099-01-01`) and **Join Fan-Out Trap** (`ORD-10027` multiplying due to duplicate `P002`)
2. **Phase 2 — Zero-Data-Loss Data Cleaning & Staging (`Tickets 2.1 – 2.3`)**
   - Building idempotent `clean_products` (25 rows), `clean_customers` (72 rows), and `clean_orders` (250 rows) without ever altering `raw_*` tables
   - **Entity Resolution** (`canonical_customer_id`) to safely merge duplicate CRM accounts (`C0001`/`C0071`, `C0010`/`C0072`) without breaking foreign keys
   - Standardizing 4 mixed date formats into ISO `YYYY-MM-DD` using SQLite `GLOB`
   - Quarantining 35 bad orders via `data_quality_flag` instead of blindly deleting rows
3. **Phase 3 — VP of Sales Financial KPIs & Forensic Audit (`Tickets 3.1 – 3.4`)**
   - Executive P&L Snapshot: **\$31,388.51 Net Revenue** | **56.10% Gross Margin** | **135 Valid Completed Orders**
   - Segment & Channel Breakdown: **Enterprise** highest AOV (**\$312.30**); **Mobile App** #1 channel (**\$9,802.89**); flagged **13.3% `Unknown` channel attribution gap**
   - Top 5 Most Profitable Products & Return/Cancellation Risk Analysis (`Pending` excluded, `HAVING COUNT(*) >= 5`)
   - Forensic Audit uncovering a **\$42,608.08 reporting discrepancy** hiding inside quarantined rows (`ORD-10222` fat-finger quantity `999` + `P022`/`P025` catalog price bugs)
4. **Phase 4 — Senior-Level SQL: CTEs & Window Functions (`Tickets 4.1 – 4.3`)**
   - Monthly Revenue & Month-over-Month (MoM) Growth % using `LAG()` + `NULLIF(..., 0)`
   - Cumulative Running Total using explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`
   - Top 3 Customers per Segment using `DENSE_RANK() OVER (PARTITION BY segment ORDER BY total_spend DESC)` (preserving real ties!)

---

## 📂 What's in This Repository

| File / Folder | Description |
| :--- | :--- |
| 📄 [`Zero-to-Hero-Practical-SQL-Data-Analytics.pdf`](./Zero-to-Hero-Practical-SQL-Data-Analytics.pdf) | **Complete 19-page Print-Ready A4 Hands-On E-Book** (with 4 SVG diagrams, copy-paste SQL, verified tables, 1-page SQLite cheatsheet & 3 self-test challenges) |
| 🌐 [`sql-hands-on-ebook.html`](./sql-hands-on-ebook.html) | Self-contained interactive HTML version of the e-book with built-in *"Save / Print as A4 PDF"* button |
| 🎬 [`Zero-to-Hero-SQL-Book-Promo-v2-Smooth.mp4`](./Zero-to-Hero-SQL-Book-Promo-v2-Smooth.mp4) | 28-second 1080p Remotion promo video featuring 3D LEGO brick animations, 3D book page flips & synced audio |
| 📊 [`DATASET/raw_customers.csv`](./DATASET/raw_customers.csv) | Messy CRM customer export (76 rows) |
| 📊 [`DATASET/raw_products.csv`](./DATASET/raw_products.csv) | Messy product catalog & pricing export (26 rows) |
| 📊 [`DATASET/raw_orders.csv`](./DATASET/raw_orders.csv) | Messy checkout transaction log (260 rows) |
| 💻 [`sql/`](./sql/) | Complete, reproducible SQL scripts organized by Phase 1 – Phase 4 |
| 🗺️ [`README_MENTOR_GUIDE.md`](./README_MENTOR_GUIDE.md) | Ticket-by-ticket bootcamp syllabus & practice guide |
| 🎥 [`book-promo-video/`](./book-promo-video/) | Remotion (React + TypeScript) source code for the promo video |

---

## 🚀 How to Follow Along (3-Minute Setup)

1. Download **DB Browser for SQLite** (free, open-source).
2. Click **New Database** → save as `ecommerce_bootcamp.db`.
3. Import [`DATASET/raw_customers.csv`](./DATASET/raw_customers.csv), [`DATASET/raw_products.csv`](./DATASET/raw_products.csv), and [`DATASET/raw_orders.csv`](./DATASET/raw_orders.csv) via **File → Import → Table from CSV file...** *(check "Column names in first line")*.
4. Click **Write Changes**, open [`Zero-to-Hero-Practical-SQL-Data-Analytics.pdf`](./Zero-to-Hero-Practical-SQL-Data-Analytics.pdf), and work through Tickets 1.1 to 4.3!

---

## 🤝 Share & Connect

This workbook is shared freely for the data analytics community. If it helped you learn SQL or prep for a data analyst interview, feel free to **⭐ star this repository** and share it with a friend!

**Happy Learning!** 👋✨ — *Putra Nurizz Irfan bin Safnirizal*
