import React from 'react';
import { interpolate, staticFile, useCurrentFrame } from 'remotion';

interface BookSheetProps {
  flipProgress: number; // 0 = right side, 1 = flipped left (-180deg)
  front: React.ReactNode;
  back: React.ReactNode;
  index: number;
  totalSheets: number;
}

const BookSheet: React.FC<BookSheetProps> = ({
  flipProgress,
  front,
  back,
  index,
  totalSheets,
}) => {
  const clamped = Math.max(0, Math.min(1, flipProgress));
  const angle = -clamped * 180;

  // Smooth physical Z depth stacking so pages never Z-fight in Chromium 3D
  const restRightZ = (totalSheets - index) * 2.2;
  const restLeftZ = (index + 1) * 2.2;
  const liftZ = Math.sin(clamped * Math.PI) * 18;
  const zOffset = interpolate(clamped, [0, 1], [restRightZ, restLeftZ]) + liftZ;

  // Clean zIndex switch at exact 90deg midpoint
  const zIndex = clamped < 0.5 ? totalSheets - index + 20 : index + 20;

  // Smooth specular bend & fold shading peaking gently at 90deg
  const midCurve = Math.sin(clamped * Math.PI);
  const shadowOpacity = midCurve * 0.34;
  const sheenPos = interpolate(clamped, [0, 1], [95, 5]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        width: '50%',
        height: '100%',
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        transform: `translateZ(${zOffset}px) rotateY(${angle}deg)`,
        zIndex,
        willChange: 'transform',
      }}
    >
      {/* FRONT FACE (Right Page) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'translateZ(0.6px)',
          borderRadius: '0 14px 14px 0',
          overflow: 'hidden',
          boxShadow: '4px 6px 16px rgba(0,0,0,0.2)',
        }}
      >
        {front}
        {/* Spine Crease Shadow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: 34,
            background:
              'linear-gradient(90deg, rgba(15,23,42,0.34) 0%, rgba(15,23,42,0.08) 45%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
        {/* Smooth Bending Light & Shadow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(90deg, rgba(0,0,0,${shadowOpacity}) 0%, rgba(255,255,255,${midCurve * 0.2}) ${sheenPos}%, rgba(0,0,0,${shadowOpacity * 0.55}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* BACK FACE (Left Page once turned) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg) translateZ(0.6px)',
          borderRadius: '14px 0 0 14px',
          overflow: 'hidden',
          boxShadow: '-4px 6px 16px rgba(0,0,0,0.2)',
        }}
      >
        {back}
        {/* Spine Crease Shadow on right edge of left page */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: 34,
            background:
              'linear-gradient(270deg, rgba(15,23,42,0.32) 0%, rgba(15,23,42,0.08) 45%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(270deg, rgba(0,0,0,${shadowOpacity * 0.8}) 0%, rgba(255,255,255,${midCurve * 0.16}) ${100 - sheenPos}%, transparent 100%)`,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

/* ---------------- INDIVIDUAL BOOK PAGE CONTENT ---------------- */

const CoverPageFace: React.FC = () => {
  const frame = useCurrentFrame();
  const foilX = interpolate(frame % 90, [0, 90], [-140, 220]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background:
          'linear-gradient(155deg, #0F172A 0%, #172554 55%, #1E3A8A 100%)',
        color: '#FFFFFF',
        padding: '28px 26px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Moving Diagonal Foil Sheen */}
      <div
        style={{
          position: 'absolute',
          top: -80,
          bottom: -80,
          left: `${foilX}%`,
          width: 90,
          transform: 'rotate(22deg)',
          background:
            'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
          pointerEvents: 'none',
        }}
      />

      <div>
        <div
          style={{
            display: 'inline-block',
            background: 'rgba(59,130,246,0.28)',
            border: '1px solid rgba(147,197,253,0.5)',
            color: '#BFDBFE',
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 1,
            padding: '4px 12px',
            borderRadius: 999,
            marginBottom: 12,
          }}
        >
          BEGINNER TO INTERMEDIATE • 100% HANDS-ON
        </div>
        <div
          style={{
            fontSize: 33,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: -0.6,
          }}
        >
          Zero to Hero:
          <br />
          <span style={{ color: '#60A5FA' }}>Practical SQL</span>
          <br />
          Data Analytics
        </div>
        <div
          style={{
            fontSize: 13.5,
            color: '#CBD5E1',
            marginTop: 8,
            fontWeight: 600,
          }}
        >
          From Messy Data to Executive Dashboards
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
        <div
          style={{
            width: 174,
            height: 174,
            borderRadius: '50%',
            padding: 6,
            background: 'linear-gradient(135deg, #60A5FA, #FFFFFF, #FACC15)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.45)',
          }}
        >
          <img
            src={staticFile('author-avatar.jpeg')}
            alt="Author"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '50%',
            }}
          />
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid rgba(148,163,184,0.35)',
          paddingTop: 10,
        }}
      >
        <div
          style={{
            fontSize: 10,
            color: '#93C5FD',
            fontWeight: 800,
            letterSpacing: 1.1,
          }}
        >
          WRITTEN BY
        </div>
        <div style={{ fontSize: 17, fontWeight: 800, marginTop: 2 }}>
          Putra Nurizz Irfan bin Safnirizal
        </div>
        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
          DB Browser for SQLite • Real E-Commerce Data
        </div>
      </div>
    </div>
  );
};

const PaperPage: React.FC<{
  tag: string;
  title: string;
  accent?: string;
  children: React.ReactNode;
  pageNum: string;
}> = ({ tag, title, accent = '#1E3A8A', children, pageNum }) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
      color: '#0F172A',
      padding: '24px 24px 18px 24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
    }}
  >
    <div>
      <div
        style={{
          background: accent,
          color: '#FFFFFF',
          borderRadius: 8,
          padding: '10px 14px',
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 1.1,
            color: '#BFDBFE',
            textTransform: 'uppercase',
          }}
        >
          {tag}
        </div>
        <div style={{ fontSize: 19, fontWeight: 800, marginTop: 2 }}>
          {title}
        </div>
      </div>
      {children}
    </div>
    <div
      style={{
        borderTop: '1px solid #E2E8F0',
        paddingTop: 6,
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 10,
        color: '#64748B',
        fontWeight: 600,
      }}
    >
      <span>Zero to Hero: Practical SQL</span>
      <span>{pageNum}</span>
    </div>
  </div>
);

const MiniCode: React.FC<{ code: string }> = ({ code }) => (
  <pre
    style={{
      background: '#0F172A',
      color: '#93C5FD',
      padding: '10px 12px',
      borderRadius: 8,
      fontSize: 11,
      lineHeight: 1.45,
      fontFamily: 'Consolas, monospace',
      margin: '8px 0',
      whiteSpace: 'pre-wrap',
      border: '1px solid #1E293B',
    }}
  >
    {code}
  </pre>
);

const MiniCallout: React.FC<{
  title: string;
  text: string;
  bg: string;
  border: string;
  color: string;
}> = ({ title, text, bg, border, color }) => (
  <div
    style={{
      background: bg,
      borderLeft: `4px solid ${border}`,
      color,
      borderRadius: 6,
      padding: '8px 11px',
      fontSize: 11.5,
      marginTop: 8,
      lineHeight: 1.4,
    }}
  >
    <div style={{ fontWeight: 800, marginBottom: 2 }}>{title}</div>
    <div>{text}</div>
  </div>
);

/* ---------------- MAIN 3D BOOK COMPONENT ---------------- */

export interface Book3DProps {
  /** Array of 4 flip progress values [coverFlip, sheet1Flip, sheet2Flip, sheet3Flip] each 0..1 */
  flips: [number, number, number, number];
  scale?: number;
  tiltX?: number;
  tiltY?: number;
}

export const Book3DPageFlip: React.FC<Book3DProps> = ({
  flips,
  scale = 1,
  tiltX = 7,
  tiltY = 0,
}) => {
  const [f0, f1, f2, f3] = flips;

  // Slide smoothly from closed center to open center as cover opens
  const openShiftX = interpolate(f0, [0, 1], [-225, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Soft ambient floor shadow OUTSIDE preserve-3d (prevents Chromium 3D raster stutter!)
  const shadowWidth = interpolate(f0, [0, 1], [470, 920], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shadowShiftX = interpolate(f0, [0, 1], [0, 0]);

  const sheets = [
    {
      flip: f0,
      front: <CoverPageFace />,
      back: (
        <PaperPage
          tag="Before You Begin"
          title="End-to-End SQL Workflow"
          pageNum="Page 2"
        >
          <p style={{ fontSize: 12.5, lineHeight: 1.5, margin: '0 0 10px 0' }}>
            Real company data is messy. Learn the exact <strong>4-Phase Pipeline</strong> using DB Browser for SQLite:
          </p>
          {[
            ['PHASE 1', 'Data Profiling & Audit', '#D97706'],
            ['PHASE 2', 'Clean Staging & Quarantine', '#1E3A8A'],
            ['PHASE 3', 'VP of Sales Financial KPIs', '#059669'],
            ['PHASE 4', 'CTEs & Window Functions', '#0F172A'],
          ].map(([p, desc, bg]) => (
            <div
              key={p}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: 7,
                padding: '7px 10px',
                marginBottom: 7,
              }}
            >
              <span
                style={{
                  background: bg,
                  color: '#FFF',
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 99,
                }}
              >
                {p}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A' }}>
                {desc}
              </span>
            </div>
          ))}
          <MiniCallout
            title="GOLDEN RULE #1"
            text="Never edit raw_* tables directly! Always build clean_* staging tables for full reproducibility."
            bg="#ECFDF5"
            border="#059669"
            color="#065F46"
          />
        </PaperPage>
      ),
    },
    {
      flip: f1,
      front: (
        <PaperPage
          tag="Chapter 1 • Phase 1"
          title="Auditing Dirty Industry Data"
          pageNum="Page 3"
        >
          <MiniCode
            code={`SELECT o.order_id, o.customer_id,
  CASE WHEN c.customer_id IS NULL
       THEN 'MISSING CUSTOMER' END
FROM raw_orders o
LEFT JOIN raw_customers c
  ON o.customer_id = c.customer_id
WHERE c.customer_id IS NULL;`}
          />
          <MiniCallout
            title="⚠️ DATA TRAP #1 — TEXT Storage Trap"
            text="$149.99 & N/A force SQLite to store prices as TEXT — SUM() silently reads '$49.99' as 0!"
            bg="#FFFBEB"
            border="#D97706"
            color="#92400E"
          />
          <MiniCallout
            title="🚨 DATA TRAP #2 — Join Fan-Out"
            text="ORD-10027 appeared TWICE because P002 was duplicated in raw_products. Always deduplicate first!"
            bg="#FEF2F2"
            border="#DC2626"
            color="#991B1B"
          />
        </PaperPage>
      ),
      back: (
        <PaperPage
          tag="Chapter 2 • Phase 2"
          title="Entity Resolution & Quarantine"
          pageNum="Page 4"
        >
          <p style={{ fontSize: 12, margin: '0 0 8px 0' }}>
            Merge duplicate CRM accounts without breaking Foreign Keys:
          </p>
          <MiniCode
            code={`CASE WHEN email IS NOT NULL
  THEN MIN(customer_id)
       OVER (PARTITION BY email)
  ELSE customer_id
END AS canonical_customer_id`}
          />
          <div
            style={{
              background: '#EFF6FF',
              borderRadius: 8,
              padding: '9px 12px',
              marginTop: 8,
              fontSize: 12,
              fontWeight: 700,
              color: '#1E3A8A',
            }}
          >
            C0001 + C0071 → Canonical C0001 (Mei Kim)
            <br />
            C0010 + C0072 → Canonical C0010 (Daniel Nguyen)
          </div>
          <MiniCallout
            title="🛡️ ZERO-DATA-LOSS QUARANTINE"
            text="215 VALID orders + 35 flagged rows (ORPHAN, INVALID_QTY, FUTURE_DATE) preserved for audit."
            bg="#ECFDF5"
            border="#059669"
            color="#065F46"
          />
        </PaperPage>
      ),
    },
    {
      flip: f2,
      front: (
        <PaperPage
          tag="Chapter 3 • Phase 3"
          title="VP of Sales Financial KPIs"
          accent="#059669"
          pageNum="Page 5"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              marginBottom: 10,
            }}
          >
            {[
              ['$31,388.51', 'Total Net Revenue'],
              ['56.10%', 'Gross Margin'],
              ['$312.30', 'Enterprise AOV (#1)'],
              ['$9,802.89', 'Mobile App (#1)'],
            ].map(([v, l]) => (
              <div
                key={l}
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #CBD5E1',
                  borderTop: '3px solid #1E3A8A',
                  borderRadius: 7,
                  padding: '8px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 900, color: '#0F172A' }}>
                  {v}
                </div>
                <div style={{ fontSize: 10, color: '#64748B', fontWeight: 700 }}>
                  {l}
                </div>
              </div>
            ))}
          </div>
          <MiniCallout
            title="🔍 $42,608.08 FORENSIC CATCH"
            text="Quarantined rows exposed fat-finger qty 999 (ORD-10222 = $40,450.51) & true P022/P025 prices!"
            bg="#FEF2F2"
            border="#DC2626"
            color="#991B1B"
          />
        </PaperPage>
      ),
      back: (
        <PaperPage
          tag="Chapter 4 • Phase 4"
          title="Senior SQL Window Functions"
          accent="#0F172A"
          pageNum="Page 6"
        >
          <MiniCode
            code={`LAG(monthly_revenue)
  OVER (ORDER BY order_month)

SUM(monthly_revenue) OVER (
  ORDER BY order_month
  ROWS BETWEEN UNBOUNDED PRECEDING
  AND CURRENT ROW
) AS cumulative_revenue

DENSE_RANK() OVER (
  PARTITION BY segment
  ORDER BY total_spend DESC
) AS spend_rank`}
          />
          <MiniCallout
            title="🏆 DENSE_RANK() CAUGHT A REAL TIE!"
            text="Arjun Park (C0036) & Owen Park (C0054) tied at Rank #3 ($46.74) — both kept fairly!"
            bg="#EFF6FF"
            border="#2563EB"
            color="#1E3A8A"
          />
        </PaperPage>
      ),
    },
    {
      flip: f3,
      front: (
        <PaperPage
          tag="Appendix • Self-Test"
          title="1-Page SQLite Cheatsheet"
          pageNum="Page 7"
        >
          <div style={{ fontSize: 12, lineHeight: 1.55 }}>
            <strong>⚡ SQL Execution Order:</strong>
            <br />
            1. <code>FROM / JOIN</code> → 2. <code>WHERE</code> → 3.{' '}
            <code>GROUP BY</code> → 4. <code>HAVING</code> → 5.{' '}
            <code>SELECT / WINDOW</code> → 6. <code>ORDER BY</code>
          </div>
          <MiniCallout
            title="🎯 3 HANDS-ON SELF-TEST CHALLENGES"
            text="1) Top 3 Cities (SF $8,138) • 2) Discount Adoption by Segment • 3) Repeat Buyers >= 3 Orders (19 customers)."
            bg="#EFF6FF"
            border="#3B82F6"
            color="#1E3A8A"
          />
          <MiniCallout
            title="✅ PRODUCTION HABITS"
            text="Use NULLIF(..., 0) to prevent divide-by-zero & 1.0/0.0 to avoid SQLite integer division."
            bg="#ECFDF5"
            border="#059669"
            color="#065F46"
          />
        </PaperPage>
      ),
      back: (
        <PaperPage
          tag="Bootcamp Complete"
          title="You Did It, Data Analyst!"
          accent="#1E3A8A"
          pageNum="Closing"
        >
          <div style={{ fontSize: 13, lineHeight: 1.6, marginTop: 10 }}>
            <strong>15 / 15 Real-World Tickets Mastered:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 10 }}>
              <li>Audited 3 messy industry CSV exports</li>
              <li>Built reproducible clean staging tables</li>
              <li>Solved Entity Resolution &amp; Quarantine</li>
              <li>Delivered VP-ready Financial KPIs</li>
              <li>Wrote Senior-level Window Functions</li>
            </ul>
          </div>
          <MiniCallout
            title="💙 FREE COMMUNITY EDITION"
            text="Share this workbook freely with friends breaking into Data Analytics!"
            bg="#EFF6FF"
            border="#3B82F6"
            color="#1E3A8A"
          />
        </PaperPage>
      ),
    },
  ];

  return (
    <div
      style={{
        position: 'relative',
        perspective: 2400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Flat Ground Shadow OUTSIDE preserve-3d (eliminates Chromium 3D jitter!) */}
      <div
        style={{
          position: 'absolute',
          width: shadowWidth * scale,
          height: 580 * scale,
          borderRadius: 24,
          background:
            'radial-gradient(ellipse at center, rgba(2,6,23,0.65) 0%, rgba(2,6,23,0.28) 65%, transparent 100%)',
          transform: `translate(${shadowShiftX}px, 38px)`,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: 900,
          height: 590,
          transformStyle: 'preserve-3d',
          transform: `translateX(${openShiftX}px) scale(${scale}) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          willChange: 'transform',
        }}
      >
        {/* Thick Paper Page-Edge Stack (Right Side Thickness) */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            bottom: 8,
            left: '50%',
            width: 'calc(50% + 10px)',
            borderRadius: '0 14px 14px 0',
            background:
              'repeating-linear-gradient(90deg, #E2E8F0 0px, #FFFFFF 2px, #CBD5E1 3px)',
            boxShadow: '6px 10px 24px rgba(0,0,0,0.35)',
            transform: 'translateZ(-4px)',
          }}
        />

        {/* Final Fixed Right Base Page (Cute Waving Chibi Closing Page!) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            width: '50%',
            height: '100%',
            borderRadius: '0 14px 14px 0',
            overflow: 'hidden',
            background:
              'linear-gradient(155deg, #0F172A 0%, #172554 55%, #1E3A8A 100%)',
            color: '#FFFFFF',
            padding: '26px 22px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            transform: 'translateZ(0px)',
            zIndex: 1,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#A7F3D0',
                letterSpacing: 1.2,
              }}
            >
              🎓 THANK YOU FOR READING
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, marginTop: 4 }}>
              Thank You &amp;
              <br />
              <span style={{ color: '#60A5FA' }}>Happy Learning!</span>
            </div>
          </div>
          <div
            style={{
              background: '#FFFFFF',
              color: '#0F172A',
              fontSize: 12,
              fontWeight: 800,
              padding: '6px 14px',
              borderRadius: 999,
            }}
          >
            You did amazing! 👋✨
          </div>
          <div
            style={{
              width: 195,
              height: 195,
              borderRadius: '50%',
              padding: 6,
              background: 'linear-gradient(135deg, #FBBF24, #60A5FA, #34D399)',
              boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
            }}
          >
            <img
              src={staticFile('author-avatar-waving.jpg')}
              alt="Waving Chibi"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '50%',
              }}
            />
          </div>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#E2E8F0' }}>
            Putra Nurizz Irfan bin Safnirizal
          </div>
        </div>

        {/* Center Book Spine Binding */}
        <div
          style={{
            position: 'absolute',
            top: -2,
            bottom: -2,
            left: 'calc(50% - 7px)',
            width: 14,
            borderRadius: 6,
            background:
              'linear-gradient(90deg, #090F1F 0%, #3B82F6 45%, #0F172A 100%)',
            transform: 'translateZ(14px)',
            zIndex: 45,
            boxShadow: '0 0 14px rgba(0,0,0,0.6)',
            opacity: interpolate(f0, [0, 0.25], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />

        {/* Animated Flipping Sheets */}
        {sheets.map((s, idx) => (
          <BookSheet
            key={idx}
            index={idx}
            totalSheets={sheets.length}
            flipProgress={s.flip}
            front={s.front}
            back={s.back}
          />
        ))}
      </div>
    </div>
  );
};
