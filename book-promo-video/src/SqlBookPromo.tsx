import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  LegoBaseplate,
  LegoBrick,
  LegoColorKey,
  LegoStackTower,
} from './components/LegoBrick';
import { Book3DPageFlip } from './components/Book3DPageFlip';

/* ==================================================================
   SCENE 1 (0–150): LEGO BRICK ASSEMBLY INTRO
   Messy Data Bricks -> Laser Sweep -> Clean SQL Pipeline LEGO Tower
   ================================================================== */
const LegoIntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Messy bricks phase (0..55), then laser sweeps across (40..68)
  const scanX = interpolate(frame, [38, 66], [-220, 2120], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const messyFade = interpolate(frame, [46, 62], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Hero Title entrance after sweep
  const titleSpring = spring({
    frame: frame - 56,
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  // Scene fade out at end
  const outOpacity = interpolate(frame, [136, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const messyBricks: Array<{
    label: string;
    color: LegoColorKey;
    x: number;
    y: number;
    rot: number;
    delay: number;
  }> = [
    { label: '"$149.99" TEXT', color: 'red', x: 180, y: 240, rot: -14, delay: 0 },
    { label: '2099-01-01 BUG', color: 'amber', x: 560, y: 170, rot: 11, delay: 4 },
    { label: 'C9990 ORPHAN', color: 'red', x: 1020, y: 250, rot: -9, delay: 8 },
    { label: 'qty: 999 !!', color: 'yellow', x: 350, y: 590, rot: 16, delay: 12 },
    { label: 'P002 DUPLICATE', color: 'purple', x: 840, y: 630, rot: -12, delay: 16 },
    { label: 'discount: "10"?', color: 'amber', x: 1320, y: 490, rot: 8, delay: 20 },
  ];

  return (
    <AbsoluteFill style={{ opacity: outOpacity }}>
      {/* PHASE 1A: Chaotic Messy Data Bricks */}
      {messyFade > 0.01 && (
        <AbsoluteFill style={{ opacity: messyFade }}>
          <div
            style={{
              position: 'absolute',
              top: 72,
              width: '100%',
              textAlign: 'center',
              fontSize: 44,
              fontWeight: 900,
              color: '#FCA5A5',
              letterSpacing: 2,
              textTransform: 'uppercase',
              textShadow: '0 4px 20px rgba(239,68,68,0.55)',
            }}
          >
            REAL INDUSTRY DATA IS MESSY...
          </div>
          {messyBricks.map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: b.x,
                top: b.y,
              }}
            >
              <LegoBrick
                studs={4}
                color={b.color}
                width={310}
                height={74}
                label={b.label}
                dropDelay={b.delay}
                dropFromY={-320}
                tilt={b.rot}
              />
            </div>
          ))}
        </AbsoluteFill>
      )}

      {/* Glowing SQL Scanner Beam */}
      {frame >= 36 && frame <= 70 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: scanX,
            width: 18,
            background: '#FFFFFF',
            boxShadow:
              '0 0 40px 18px #3B82F6, 0 0 90px 40px rgba(96,165,250,0.75)',
            zIndex: 50,
          }}
        />
      )}

      {/* PHASE 1B: Clean Snapping LEGO Pipeline + Book Title */}
      {frame >= 54 && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 105px',
          }}
        >
          {/* Left Hero Typography */}
          <div
            style={{
              width: 820,
              opacity: titleSpring,
              transform: `translateX(${interpolate(titleSpring, [0, 1], [-80, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: 'rgba(59, 130, 246, 0.25)',
                border: '2px solid #60A5FA',
                color: '#BFDBFE',
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 2,
                padding: '8px 22px',
                borderRadius: 999,
                marginBottom: 24,
              }}
            >
              NEW HANDS-ON SQL WORKBOOK
            </div>
            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                lineHeight: 1.03,
                color: '#FFFFFF',
                letterSpacing: -2,
                textShadow: '0 10px 34px rgba(0,0,0,0.5)',
              }}
            >
              ZERO TO HERO:
              <br />
              <span style={{ color: '#60A5FA' }}>PRACTICAL SQL</span>
              <br />
              DATA ANALYTICS
            </div>
            <div
              style={{
                fontSize: 28,
                color: '#CBD5E1',
                marginTop: 22,
                fontWeight: 600,
                lineHeight: 1.4,
              }}
            >
              Build clean analytics brick by brick — from dirty CSVs to
              Executive Dashboards in{' '}
              <strong style={{ color: '#FACC15' }}>DB Browser for SQLite</strong>.
            </div>
          </div>

          {/* Right: Snapping 4-Tier SQL Pipeline LEGO Pyramid */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ zIndex: 4 }}>
              <LegoBrick
                studs={4}
                color="yellow"
                width={380}
                height={78}
                label="PHASE 4: WINDOWS"
                sublabel="LAG() • DENSE_RANK() • Running Total"
                dropDelay={96}
                dropFromY={-360}
              />
            </div>
            <div style={{ marginTop: -12, zIndex: 3 }}>
              <LegoBrick
                studs={5}
                color="emerald"
                width={470}
                height={78}
                label="PHASE 3: BUSINESS KPIs"
                sublabel="$31.4K Net Rev • 56.1% Margin • AOV"
                dropDelay={84}
                dropFromY={-360}
              />
            </div>
            <div style={{ marginTop: -12, zIndex: 2 }}>
              <LegoBrick
                studs={6}
                color="blue"
                width={560}
                height={78}
                label="PHASE 2: CLEAN & QUARANTINE"
                sublabel="Entity Resolution • ISO Dates • Flags"
                dropDelay={72}
                dropFromY={-360}
              />
            </div>
            <div style={{ marginTop: -12, zIndex: 1 }}>
              <LegoBrick
                studs={8}
                color="navy"
                width={650}
                height={82}
                label="PHASE 1: DATA PROFILING & AUDIT"
                sublabel="Duplicate PKs • typeof() • LEFT JOIN Orphans"
                dropDelay={60}
                dropFromY={-360}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ==================================================================
   SCENES 2 & 3 COMBINED (150–585): CONTINUOUS BUTTER-SMOOTH 3D BOOK
   Drops onto LEGO pedestal -> Smooth Cover Open -> 3 Smooth Page Flips
   Zero scene-cut jump, zero spring overshoot, silky cubic-bezier curves!
   ================================================================== */
const BookShowcaseContinuousScene: React.FC = () => {
  const frame = useCurrentFrame(); // local 0..435 (global 150..585)
  const { fps } = useVideoConfig();

  const smoothPageEase = Easing.bezier(0.38, 0, 0.22, 1);

  // 1. Book drops smoothly onto the LEGO pedestal (local frames 14..46)
  const dropSpring = spring({
    frame: frame - 14,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.9 },
  });
  const bookDropY = interpolate(dropSpring, [0, 1], [-560, 0]);

  // 2. Four buttery-smooth 3D page turns (synced to audio SFX at global 254, 365, 435, 505!)
  const flipCover = interpolate(frame, [104, 152], [0, 1], {
    easing: smoothPageEase,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flip1 = interpolate(frame, [215, 260], [0, 1], {
    easing: smoothPageEase,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flip2 = interpolate(frame, [285, 330], [0, 1], {
    easing: smoothPageEase,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flip3 = interpolate(frame, [355, 400], [0, 1], {
    easing: smoothPageEase,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gentle, ultra-smooth scale & camera parallax (no sudden jumps!)
  const baseScale = interpolate(dropSpring, [0, 1], [0.88, 1.12]);
  const openZoom = interpolate(flipCover, [0, 1], [0, 0.04]);
  const bookScale = baseScale + openZoom;

  const tiltY =
    interpolate(flipCover, [0, 1], [-10, 0]) +
    Math.sin(frame * 0.025) * 3.2;
  const tiltX = 7.5 + Math.cos(frame * 0.022) * 1.4;

  // Pedestal smoothly fades out once cover finishes opening; callout bricks smoothly glide in
  const pedestalOpacity = interpolate(frame, [160, 185], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const calloutOpacity = interpolate(frame, [185, 205], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Top title banner entrance
  const bannerSpring = spring({
    frame: frame - 24,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  // Dynamic chapter label synced to each spread
  let stageBadge = '📖 PRINT-READY A4 WORKBOOK • OPENING THE COVER';
  let stageAccent = '#1E3A8A';
  let leftChip = '⚠️ TEXT Storage Trap';
  let rightChip = '🚨 Join Fan-Out Catch';

  if (frame >= 375) {
    stageBadge = 'APPENDIX & CLOSING • THANK YOU & HAPPY LEARNING!';
    stageAccent = '#10B981';
    leftChip = '🎯 3 Self-Test Challenges';
    rightChip = '👋 Cute Waving Finale';
  } else if (frame >= 305) {
    stageBadge = 'CHAPTERS 3 & 4 • VP KPIs & SENIOR WINDOW FUNCTIONS';
    stageAccent = '#2563EB';
    leftChip = '💰 $31,388.51 Net Rev';
    rightChip = '🏆 DENSE_RANK() & LAG()';
  } else if (frame >= 232) {
    stageBadge = 'CHAPTER 2 • ENTITY RESOLUTION & ZERO-DATA-LOSS QUARANTINE';
    stageAccent = '#1E3A8A';
    leftChip = '🔗 C0001 + C0071 Merged';
    rightChip = '🛡️ 215 VALID • 35 Flagged';
  } else if (frame >= 152) {
    stageBadge = 'CHAPTER 1 • END-TO-END SQL WORKFLOW & DATA AUDIT';
    stageAccent = '#D97706';
    leftChip = '⚠️ TEXT Storage Trap';
    rightChip = '🚨 Join Fan-Out Catch';
  }

  const outOpacity = interpolate(frame, [419, 435], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ opacity: outOpacity }}>
      {/* Top Dynamic Banner */}
      <div
        style={{
          position: 'absolute',
          top: 38,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          opacity: bannerSpring,
          transform: `translateY(${interpolate(bannerSpring, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            background: stageAccent,
            color: '#FFFFFF',
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 1.1,
            padding: '10px 30px',
            borderRadius: 999,
            boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
            border: '2px solid rgba(255,255,255,0.3)',
          }}
        >
          {stageBadge}
        </div>
      </div>

      {/* Continuous 3D Flipping Book */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${bookDropY - 16}px)`,
        }}
      >
        <Book3DPageFlip
          flips={[flipCover, flip1, flip2, flip3]}
          scale={bookScale}
          tiltX={tiltX}
          tiltY={tiltY}
        />
      </div>

      {/* Bottom LEGO Pedestal Platform (during cover reveal & opening) */}
      {pedestalOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 34,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            opacity: pedestalOpacity,
            zIndex: 5,
          }}
        >
          <LegoBrick
            studs={4}
            color="blue"
            width={240}
            height={54}
            label="3 RAW CSVs"
            dropDelay={0}
            dropFromY={180}
          />
          <LegoBrick
            studs={4}
            color="yellow"
            width={260}
            height={54}
            label="15 REAL TICKETS"
            dropDelay={5}
            dropFromY={180}
          />
          <LegoBrick
            studs={4}
            color="emerald"
            width={260}
            height={54}
            label="4 SVG DIAGRAMS"
            dropDelay={10}
            dropFromY={180}
          />
          <LegoBrick
            studs={4}
            color="navy"
            width={260}
            height={54}
            label="SQLITE READY"
            dropDelay={15}
            dropFromY={180}
          />
        </div>
      )}

      {/* Dynamic Side LEGO Callout Bricks (during chapter flips) */}
      {calloutOpacity > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              bottom: 36,
              left: 120,
              opacity: calloutOpacity,
            }}
          >
            <LegoBrick
              studs={4}
              color="amber"
              width={360}
              height={56}
              label={leftChip}
              dropDelay={0}
              dropFromY={0}
              showClickSpark={false}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 36,
              right: 120,
              opacity: calloutOpacity,
            }}
          >
            <LegoBrick
              studs={4}
              color="emerald"
              width={360}
              height={56}
              label={rightChip}
              dropDelay={0}
              dropFromY={0}
              showClickSpark={false}
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ==================================================================
   SCENE 4 (585–705): LEGO DATA DASHBOARD EXPLOSION!
   Animated KPI Counters + Brick-by-Brick 3D LEGO Revenue Towers
   ================================================================== */
const LegoDashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const countProg = spring({
    frame: frame - 6,
    fps,
    config: { damping: 20, stiffness: 80 },
  });

  const rev = (31388.51 * countProg).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const margin = (56.1 * countProg).toFixed(2);
  const orders = Math.round(135 * countProg);

  const outOpacity = interpolate(frame, [106, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: outOpacity,
        padding: '46px 90px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Executive KPI Banner */}
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: '#60A5FA',
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          🧱 REAL VERIFIED OUTPUTS FROM ECOMMERCE_BOOTCAMP.DB
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 28,
          }}
        >
          {[
            { val: `$${rev}`, lbl: 'Total Net Revenue', col: '#60A5FA' },
            { val: `${margin}%`, lbl: 'Gross Profit Margin', col: '#34D399' },
            { val: `${orders}`, lbl: 'Valid Completed Orders', col: '#FACC15' },
          ].map((k) => (
            <div
              key={k.lbl}
              style={{
                background: 'rgba(15, 23, 42, 0.82)',
                border: `2px solid ${k.col}`,
                borderRadius: 16,
                padding: '18px 36px',
                minWidth: 340,
                boxShadow: '0 14px 32px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ fontSize: 52, fontWeight: 900, color: '#FFFFFF' }}>
                {k.val}
              </div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: k.col,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                }}
              >
                {k.lbl}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Brick-by-Brick 3D LEGO Revenue Towers */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 64,
          marginBottom: 12,
        }}
      >
        <LegoStackTower
          bricks={8}
          color="blue"
          title="ENTERPRISE"
          valueLabel="$13,428.70"
          subLabel="AOV $312.30 (#1)"
          startDelay={14}
          width={270}
        />
        <LegoStackTower
          bricks={7}
          color="emerald"
          title="SMB"
          valueLabel="$11,784.57"
          subLabel="47 Orders"
          startDelay={22}
          width={270}
        />
        <LegoStackTower
          bricks={4}
          color="amber"
          title="CONSUMER"
          valueLabel="$5,815.82"
          subLabel="40 Orders"
          startDelay={30}
          width={270}
        />
        <LegoStackTower
          bricks={6}
          color="purple"
          title="MOBILE APP (#1)"
          valueLabel="$9,802.89"
          subLabel="Top Channel"
          startDelay={38}
          width={270}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ==================================================================
   SCENE 5 (705–840): CUTE WAVING CHIBI FINALE!
   ================================================================== */
const CuteWavingFinaleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 160, mass: 0.8 },
  });

  const bubblePop = spring({
    frame: frame - 16,
    fps,
    config: { damping: 10, stiffness: 200 },
  });

  // Adorable gentle waving rock animation!
  const cuteRock = Math.sin(frame * 0.22) * 4.5;
  const cuteBob = Math.sin(frame * 0.14) * 6;

  // Twinkling decorative stars
  const stars = [
    { x: 260, y: 210, size: 34, color: '#FACC15', speed: 0.18 },
    { x: 1620, y: 230, size: 40, color: '#60A5FA', speed: 0.15 },
    { x: 340, y: 690, size: 28, color: '#34D399', speed: 0.22 },
    { x: 1560, y: 650, size: 32, color: '#F472B6', speed: 0.2 },
    { x: 520, y: 310, size: 22, color: '#FFFFFF', speed: 0.25 },
    { x: 1410, y: 340, size: 24, color: '#FDE047', speed: 0.19 },
  ];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      {/* Floating Twinkling Stars */}
      {stars.map((s, idx) => {
        const sc = 0.75 + Math.sin(frame * s.speed + idx) * 0.35;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y + Math.sin(frame * 0.08 + idx) * 14,
              fontSize: s.size,
              color: s.color,
              transform: `scale(${sc}) rotate(${frame * 1.4 + idx * 40}deg)`,
              opacity: 0.9,
              textShadow: `0 0 18px ${s.color}`,
            }}
          >
            ✦
          </div>
        );
      })}

      {/* Speech Bubble */}
      <div
        style={{
          background: '#FFFFFF',
          color: '#0F172A',
          fontSize: 28,
          fontWeight: 900,
          padding: '14px 34px',
          borderRadius: 999,
          boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
          marginBottom: 24,
          position: 'relative',
          opacity: bubblePop,
          transform: `scale(${interpolate(bubblePop, [0, 1], [0.5, 1])})`,
        }}
      >
        You did amazing! See you in the next dataset! 👋✨
      </div>

      {/* Cute Rocking Waving Chibi Avatar */}
      <div
        style={{
          width: 340,
          height: 340,
          borderRadius: '50%',
          padding: 12,
          background: 'linear-gradient(135deg, #FACC15, #60A5FA, #34D399, #FFFFFF)',
          boxShadow:
            '0 24px 60px rgba(0,0,0,0.55), 0 0 0 22px rgba(96,165,250,0.16)',
          transform: `scale(${pop}) translateY(${cuteBob}px) rotate(${cuteRock}deg)`,
        }}
      >
        <img
          src={staticFile('author-avatar-waving.jpg')}
          alt="Waving Chibi Author"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '50%',
            display: 'block',
          }}
        />
      </div>

      {/* Thank You Headline */}
      <div
        style={{
          marginTop: 28,
          opacity: pop,
          transform: `translateY(${interpolate(pop, [0, 1], [35, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 74,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: -1.5,
            lineHeight: 1.08,
            textShadow: '0 8px 28px rgba(0,0,0,0.5)',
          }}
        >
          THANK YOU &amp;{' '}
          <span style={{ color: '#60A5FA' }}>HAPPY LEARNING!</span>
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: '#E2E8F0',
            marginTop: 12,
          }}
        >
          Written by{' '}
          <span style={{ color: '#FACC15' }}>
            Putra Nurizz Irfan bin Safnirizal
          </span>
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: '#93C5FD',
            marginTop: 6,
          }}
        >
          Zero to Hero: Practical SQL Data Analytics • Free Community Workbook
        </div>
      </div>

      {/* Celebratory Bottom LEGO Arch */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          display: 'flex',
          gap: 12,
        }}
      >
        <LegoBrick
          studs={4}
          color="navy"
          width={220}
          height={44}
          label="AUDIT"
          dropDelay={10}
          dropFromY={120}
        />
        <LegoBrick
          studs={4}
          color="blue"
          width={220}
          height={44}
          label="CLEAN"
          dropDelay={15}
          dropFromY={120}
        />
        <LegoBrick
          studs={4}
          color="emerald"
          width={220}
          height={44}
          label="ANALYZE"
          dropDelay={20}
          dropFromY={120}
        />
        <LegoBrick
          studs={4}
          color="yellow"
          width={260}
          height={44}
          label="HAPPY LEARNING!"
          dropDelay={25}
          dropFromY={120}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ==================================================================
   MAIN COMPOSITION (840 Frames = 28s @ 30 FPS)
   ================================================================== */
export const SqlBookPromo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <LegoBaseplate>
        <Audio src={staticFile('bgm-sfx.wav')} />
        <Sequence from={0} durationInFrames={150}>
          <LegoIntroScene />
        </Sequence>
        <Sequence from={150} durationInFrames={435}>
          <BookShowcaseContinuousScene />
        </Sequence>
        <Sequence from={585} durationInFrames={120}>
          <LegoDashboardScene />
        </Sequence>
        <Sequence from={705} durationInFrames={135}>
          <CuteWavingFinaleScene />
        </Sequence>
      </LegoBaseplate>
    </AbsoluteFill>
  );
};
