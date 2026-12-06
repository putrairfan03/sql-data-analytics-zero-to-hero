import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type LegoColorKey =
  | 'navy'
  | 'blue'
  | 'yellow'
  | 'emerald'
  | 'red'
  | 'amber'
  | 'white'
  | 'purple';

const LEGO_PALETTE: Record<
  LegoColorKey,
  {
    main: string;
    light: string;
    dark: string;
    studTop: string;
    text: string;
    subtext: string;
    glow: string;
  }
> = {
  navy: {
    main: '#1E3A8A',
    light: '#2D52B8',
    dark: '#0F1F52',
    studTop: '#365ED1',
    text: '#FFFFFF',
    subtext: '#BFDBFE',
    glow: 'rgba(59, 130, 246, 0.5)',
  },
  blue: {
    main: '#2563EB',
    light: '#60A5FA',
    dark: '#1D4ED8',
    studTop: '#3B82F6',
    text: '#FFFFFF',
    subtext: '#DBEAFE',
    glow: 'rgba(96, 165, 250, 0.55)',
  },
  yellow: {
    main: '#FACC15',
    light: '#FEF08A',
    dark: '#CA8A04',
    studTop: '#FDE047',
    text: '#0F172A',
    subtext: '#713F12',
    glow: 'rgba(250, 204, 21, 0.6)',
  },
  emerald: {
    main: '#10B981',
    light: '#6EE7B7',
    dark: '#047857',
    studTop: '#34D399',
    text: '#FFFFFF',
    subtext: '#D1FAE5',
    glow: 'rgba(16, 185, 129, 0.55)',
  },
  red: {
    main: '#EF4444',
    light: '#FCA5A5',
    dark: '#B91C1C',
    studTop: '#F87171',
    text: '#FFFFFF',
    subtext: '#FEE2E2',
    glow: 'rgba(239, 68, 68, 0.55)',
  },
  amber: {
    main: '#F59E0B',
    light: '#FDE68A',
    dark: '#B45309',
    studTop: '#FBBF24',
    text: '#0F172A',
    subtext: '#78350F',
    glow: 'rgba(245, 158, 11, 0.55)',
  },
  white: {
    main: '#F8FAFC',
    light: '#FFFFFF',
    dark: '#CBD5E1',
    studTop: '#F1F5F9',
    text: '#0F172A',
    subtext: '#475569',
    glow: 'rgba(255, 255, 255, 0.5)',
  },
  purple: {
    main: '#7C3AED',
    light: '#C4B5FD',
    dark: '#5B21B6',
    studTop: '#8B5CF6',
    text: '#FFFFFF',
    subtext: '#EDE9FE',
    glow: 'rgba(139, 92, 246, 0.55)',
  },
};

export const LegoBaseplate: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 0.35) % 48;
  const driftY = (frame * 0.2) % 48;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 35%, #172554 0%, #0B1224 62%, #050814 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle 3D Stud Pattern */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          transform: `translate(${driftX}px, ${driftY}px)`,
          backgroundImage: `radial-gradient(circle at 24px 24px, rgba(96, 165, 250, 0.14) 0px, rgba(96, 165, 250, 0.08) 8px, rgba(2, 6, 23, 0.45) 10px, transparent 11px)`,
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />
      {/* Studio Ambient Glow Orbs */}
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          borderRadius: '50%',
          top: -220,
          right: -140,
          background:
            'radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 65%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 650,
          height: 650,
          borderRadius: '50%',
          bottom: -240,
          left: -120,
          background:
            'radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 65%)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};

interface LegoBrickProps {
  studs?: number;
  color: LegoColorKey;
  width: number;
  height?: number;
  label?: string;
  sublabel?: string;
  dropDelay?: number;
  dropFromY?: number;
  tilt?: number;
  showClickSpark?: boolean;
  style?: React.CSSProperties;
}

export const LegoBrick: React.FC<LegoBrickProps> = ({
  studs = 4,
  color,
  width,
  height = 68,
  label,
  sublabel,
  dropDelay = 0,
  dropFromY = -260,
  tilt = 0,
  showClickSpark = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pal = LEGO_PALETTE[color];

  const dropSpring = spring({
    frame: frame - dropDelay,
    fps,
    config: { damping: 11, stiffness: 250, mass: 0.72 },
  });

  const y = interpolate(dropSpring, [0, 1], [dropFromY, 0]);
  const scaleY = interpolate(
    dropSpring,
    [0, 0.75, 0.9, 1],
    [1.08, 0.92, 1.03, 1]
  );
  const opacity = interpolate(frame - dropDelay, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Snap spark burst right as brick lands (~8 frames after dropDelay)
  const sparkT = frame - (dropDelay + 7);
  const sparkOpacity =
    showClickSpark && sparkT >= 0 && sparkT <= 14
      ? interpolate(sparkT, [0, 4, 14], [0, 1, 0])
      : 0;
  const sparkSpread =
    showClickSpark && sparkT >= 0
      ? interpolate(sparkT, [0, 14], [8, 42], { extrapolateRight: 'clamp' })
      : 0;

  const studWidth = Math.min(34, Math.max(18, (width - 28) / studs - 10));

  return (
    <div
      style={{
        position: 'relative',
        width,
        height: height + 14,
        opacity,
        transform: `translateY(${y}px) scaleY(${scaleY}) rotate(${tilt}deg)`,
        transformOrigin: 'center bottom',
        ...style,
      }}
    >
      {/* Top Row of 3D LEGO Studs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-evenly',
          alignItems: 'flex-end',
          paddingLeft: 10,
          paddingRight: 10,
          height: 15,
        }}
      >
        {Array.from({ length: studs }).map((_, idx) => (
          <div
            key={idx}
            style={{
              width: studWidth,
              height: 14,
              borderRadius: '5px 5px 0 0',
              background: `linear-gradient(90deg, ${pal.dark} 0%, ${pal.studTop} 30%, ${pal.light} 55%, ${pal.main} 82%, ${pal.dark} 100%)`,
              borderTop: `2px solid ${pal.light}`,
              boxShadow: `inset 0 2px 3px rgba(255,255,255,0.45), 0 2px 4px rgba(0,0,0,0.4)`,
            }}
          />
        ))}
      </div>

      {/* Main Glossy Brick Body */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height,
          borderRadius: 8,
          background: `linear-gradient(175deg, ${pal.light} 0%, ${pal.main} 18%, ${pal.main} 82%, ${pal.dark} 100%)`,
          borderTop: `2px solid rgba(255,255,255,0.45)`,
          borderLeft: `2px solid rgba(255,255,255,0.22)`,
          borderRight: `3px solid ${pal.dark}`,
          borderBottom: `6px solid ${pal.dark}`,
          boxShadow: `0 14px 28px rgba(0,0,0,0.45), 0 0 20px ${pal.glow}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 14px',
          overflow: 'hidden',
        }}
      >
        {/* Glossy plastic reflection streak */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '38%',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
          }}
        />
        {label && (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              fontSize: height >= 64 ? 22 : 16,
              fontWeight: 900,
              color: pal.text,
              letterSpacing: 0.4,
              textAlign: 'center',
              lineHeight: 1.1,
              textShadow:
                pal.text === '#FFFFFF'
                  ? '0 2px 4px rgba(0,0,0,0.35)'
                  : 'none',
            }}
          >
            {label}
          </div>
        )}
        {sublabel && (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              fontSize: 13,
              fontWeight: 700,
              color: pal.subtext,
              marginTop: 2,
              textAlign: 'center',
            }}
          >
            {sublabel}
          </div>
        )}
      </div>

      {/* Snap-Click Impact Sparks */}
      {sparkOpacity > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              bottom: -2,
              left: -sparkSpread * 0.5,
              width: 14,
              height: 4,
              borderRadius: 99,
              background: '#FDE047',
              opacity: sparkOpacity,
              transform: 'rotate(-20deg)',
              boxShadow: '0 0 10px #FDE047',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -2,
              right: -sparkSpread * 0.5,
              width: 14,
              height: 4,
              borderRadius: 99,
              background: '#60A5FA',
              opacity: sparkOpacity,
              transform: 'rotate(20deg)',
              boxShadow: '0 0 10px #60A5FA',
            }}
          />
        </>
      )}
    </div>
  );
};

interface LegoStackTowerProps {
  bricks: number;
  color: LegoColorKey;
  title: string;
  valueLabel: string;
  subLabel: string;
  startDelay: number;
  width?: number;
}

export const LegoStackTower: React.FC<LegoStackTowerProps> = ({
  bricks,
  color,
  title,
  valueLabel,
  subLabel,
  startDelay,
  width = 220,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelDelay = startDelay + bricks * 4 + 4;
  const labelSpring = spring({
    frame: frame - labelDelay,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        width,
      }}
    >
      {/* Floating Value Pill on top of stack */}
      <div
        style={{
          marginBottom: 14,
          textAlign: 'center',
          opacity: labelSpring,
          transform: `translateY(${interpolate(labelSpring, [0, 1], [18, 0])}px) scale(${interpolate(labelSpring, [0, 1], [0.8, 1])})`,
        }}
      >
        <div
          style={{
            fontSize: 32,
            fontWeight: 900,
            color: '#FFFFFF',
            textShadow: '0 4px 16px rgba(0,0,0,0.5)',
          }}
        >
          {valueLabel}
        </div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: '#93C5FD',
            marginTop: 2,
          }}
        >
          {subLabel}
        </div>
      </div>

      {/* Stacked Bricks (Top to Bottom DOM, Bottom-Up Delay!) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {Array.from({ length: bricks }).map((_, i) => {
          const fromBottomIdx = bricks - 1 - i;
          return (
            <div
              key={i}
              style={{
                marginTop: i === 0 ? 0 : -13,
                zIndex: bricks - i,
              }}
            >
              <LegoBrick
                studs={4}
                color={color}
                width={width}
                height={42}
                dropDelay={startDelay + fromBottomIdx * 4}
                dropFromY={-300}
                showClickSpark={fromBottomIdx === bricks - 1}
              />
            </div>
          );
        })}
      </div>

      {/* Baseplate Title */}
      <div
        style={{
          marginTop: 14,
          background: 'rgba(15, 23, 42, 0.85)',
          border: '2px solid rgba(96, 165, 250, 0.4)',
          borderRadius: 10,
          padding: '8px 18px',
          fontSize: 20,
          fontWeight: 800,
          color: '#FFFFFF',
          letterSpacing: 0.6,
        }}
      >
        {title}
      </div>
    </div>
  );
};
