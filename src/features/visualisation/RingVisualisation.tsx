import React from 'react';
import type {
  DiamondShapeId,
  Language,
  MetalOptionId,
  RingSettingId,
} from '../../types';
import { translations } from '../../i18n/translations';

export interface RingVisualisationProps {
  settingId: RingSettingId;
  shapeId: DiamondShapeId;
  metalId: MetalOptionId;
  carat: number;
  engraving?: string;
  viewMode?: 'top' | 'profile';
  onViewModeChange?: (mode: 'top' | 'profile') => void;
  lang?: Language;
  compact?: boolean;
}

interface MetalPalette {
  light: string;
  mid: string;
  dark: string;
  stroke: string;
}

const METAL_PALETTES: Record<MetalOptionId, MetalPalette> = {
  '14k-yellow-gold': {
    light: '#F4E4BC',
    mid: '#DFC58B',
    dark: '#B2904B',
    stroke: '#8D6E33',
  },
  '18k-yellow-gold': {
    light: '#F6DF9F',
    mid: '#D8B467',
    dark: '#A67F34',
    stroke: '#7E5E22',
  },
  '14k-white-gold': {
    light: '#FBFBF9',
    mid: '#DEDDD8',
    dark: '#A8A6A0',
    stroke: '#7E7C76',
  },
  '18k-white-gold': {
    light: '#FFFFFF',
    mid: '#E8E8E4',
    dark: '#B2B1AC',
    stroke: '#82817B',
  },
  '14k-rose-gold': {
    light: '#F5DDD0',
    mid: '#E3B7A2',
    dark: '#BA836A',
    stroke: '#8F5E48',
  },
  '18k-rose-gold': {
    light: '#F3D2C1',
    mid: '#DFAC95',
    dark: '#B37359',
    stroke: '#86503B',
  },
};

function getCaratScale(carat: number): number {
  const clamped = Math.max(0.3, Math.min(5.0, carat));
  // Smooth cube-root-like visual scaling (diameter scales ~ carat^(1/3))
  return 0.68 + Math.pow((clamped - 0.3) / 4.7, 0.48) * 0.66;
}

function DiamondShapeSvg({
  shapeId,
  scale,
  uid,
}: {
  shapeId: DiamondShapeId;
  scale: number;
  uid: string;
}) {
  const fill = `url(#diamondGrad-${uid})`;
  const facetStroke = 'rgba(130, 140, 155, 0.42)';
  const highlightFill = 'rgba(255, 255, 255, 0.72)';

  return (
    <g transform={`translate(200, 175) scale(${scale.toFixed(3)})`}>
      {shapeId === 'round' && (
        <>
          <circle r="34" fill={fill} stroke="#9BA3AE" strokeWidth="1.2" />
          <polygon
            points="0,-20 14,-14 20,0 14,14 0,20 -14,14 -20,0 -14,-14"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={Math.cos((deg * Math.PI) / 180) * 20}
              y1={Math.sin((deg * Math.PI) / 180) * 20}
              x2={Math.cos((deg * Math.PI) / 180) * 34}
              y2={Math.sin((deg * Math.PI) / 180) * 34}
              stroke={facetStroke}
              strokeWidth="0.85"
            />
          ))}
        </>
      )}

      {shapeId === 'oval' && (
        <>
          <ellipse rx="27" ry="39" fill={fill} stroke="#9BA3AE" strokeWidth="1.2" />
          <ellipse rx="15" ry="23" fill={highlightFill} stroke={facetStroke} strokeWidth="0.9" />
          <line x1="0" y1="-39" x2="0" y2="-23" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="0" y1="23" x2="0" y2="39" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="-27" y1="0" x2="-15" y2="0" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="15" y1="0" x2="27" y2="0" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="-19" y1="-27" x2="-10" y2="-16" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="19" y1="-27" x2="10" y2="-16" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="-19" y1="27" x2="-10" y2="16" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="19" y1="27" x2="10" y2="16" stroke={facetStroke} strokeWidth="0.8" />
        </>
      )}

      {shapeId === 'emerald' && (
        <>
          <polygon
            points="-18,-38 18,-38 26,-30 26,30 18,38 -18,38 -26,30 -26,-30"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <polygon
            points="-13,-30 13,-30 19,-24 19,24 13,30 -13,30 -19,24 -19,-24"
            fill="none"
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <polygon
            points="-9,-22 9,-22 12,-18 12,18 9,22 -9,22 -12,18 -12,-18"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="-18" y1="-38" x2="-9" y2="-22" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="18" y1="-38" x2="9" y2="-22" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="18" y1="38" x2="9" y2="22" stroke={facetStroke} strokeWidth="0.8" />
          <line x1="-18" y1="38" x2="-9" y2="22" stroke={facetStroke} strokeWidth="0.8" />
        </>
      )}

      {shapeId === 'asscher' && (
        <>
          <polygon
            points="-20,-32 20,-32 32,-20 32,20 20,32 -20,32 -32,20 -32,-20"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <polygon
            points="-14,-23 14,-23 23,-14 23,14 14,23 -14,23 -23,14 -23,-14"
            fill="none"
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <polygon
            points="-9,-14 9,-14 14,-9 14,9 9,14 -9,14 -14,9 -14,-9"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="-20" y1="-32" x2="20" y2="32" stroke={facetStroke} strokeWidth="0.65" />
          <line x1="20" y1="-32" x2="-20" y2="32" stroke={facetStroke} strokeWidth="0.65" />
        </>
      )}

      {shapeId === 'princess' && (
        <>
          <rect x="-30" y="-30" width="60" height="60" fill={fill} stroke="#9BA3AE" strokeWidth="1.2" />
          <rect
            x="-18"
            y="-18"
            width="36"
            height="36"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="-30" y1="-30" x2="30" y2="30" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="30" y1="-30" x2="-30" y2="30" stroke={facetStroke} strokeWidth="0.85" />
          <polygon points="0,-30 30,0 0,30 -30,0" fill="none" stroke={facetStroke} strokeWidth="0.75" />
        </>
      )}

      {shapeId === 'cushion' && (
        <>
          <rect
            x="-31"
            y="-33"
            width="62"
            height="66"
            rx="16"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <rect
            x="-18"
            y="-20"
            width="36"
            height="40"
            rx="8"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="-24" y1="-26" x2="-13" y2="-15" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="24" y1="-26" x2="13" y2="-15" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="24" y1="26" x2="13" y2="15" stroke={facetStroke} strokeWidth="0.85" />
          <line x1="-24" y1="26" x2="-13" y2="15" stroke={facetStroke} strokeWidth="0.85" />
        </>
      )}

      {shapeId === 'radiant' && (
        <>
          <polygon
            points="-20,-36 20,-36 28,-28 28,28 20,36 -20,36 -28,28 -28,-28"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <polygon
            points="-13,-23 13,-23 18,-18 18,18 13,23 -13,23 -18,18 -18,-18"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="-20" y1="-36" x2="20" y2="36" stroke={facetStroke} strokeWidth="0.75" />
          <line x1="20" y1="-36" x2="-20" y2="36" stroke={facetStroke} strokeWidth="0.75" />
          <line x1="-28" y1="0" x2="28" y2="0" stroke={facetStroke} strokeWidth="0.7" />
        </>
      )}

      {shapeId === 'pear' && (
        <>
          <path
            d="M 0,-42 C 16,-20 28,-4 28,12 C 28,28 16,38 0,38 C -16,38 -28,28 -28,12 C -28,-4 -16,-20 0,-42 Z"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <path
            d="M 0,-25 C 10,-10 16,0 16,11 C 16,20 9,26 0,26 C -9,26 -16,20 -16,11 C -16,0 -10,-10 0,-25 Z"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="0" y1="-42" x2="0" y2="38" stroke={facetStroke} strokeWidth="0.75" />
          <line x1="-28" y1="12" x2="28" y2="12" stroke={facetStroke} strokeWidth="0.75" />
        </>
      )}

      {shapeId === 'marquise' && (
        <>
          <path
            d="M 0,-44 C 18,-26 24,-10 24,0 C 24,10 18,26 0,44 C -18,26 -24,10 -24,0 C -24,-10 -18,-26 0,-44 Z"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <path
            d="M 0,-28 C 10,-15 14,-6 14,0 C 14,6 10,15 0,28 C -10,15 -14,6 -14,0 C -14,-6 -10,-15 0,-28 Z"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="0" y1="-44" x2="0" y2="44" stroke={facetStroke} strokeWidth="0.75" />
          <line x1="-24" y1="0" x2="24" y2="0" stroke={facetStroke} strokeWidth="0.75" />
        </>
      )}

      {shapeId === 'heart' && (
        <>
          <path
            d="M 0,36 C -22,20 -34,4 -34,-12 C -34,-26 -23,-34 -12,-34 C -5,-34 0,-28 0,-22 C 0,-28 5,-34 12,-34 C 23,-34 34,-26 34,-12 C 34,4 22,20 0,36 Z"
            fill={fill}
            stroke="#9BA3AE"
            strokeWidth="1.2"
          />
          <path
            d="M 0,22 C -13,12 -20,2 -20,-8 C -20,-16 -14,-21 -7,-21 C -3,-21 0,-17 0,-13 C 0,-17 3,-21 7,-21 C 14,-21 20,-16 20,-8 C 20,2 13,12 0,22 Z"
            fill={highlightFill}
            stroke={facetStroke}
            strokeWidth="0.9"
          />
          <line x1="0" y1="-22" x2="0" y2="36" stroke={facetStroke} strokeWidth="0.75" />
        </>
      )}

      {/* Subtle sparkle specular glint */}
      <g opacity="0.85">
        <line x1="-10" y1="-12" x2="-10" y2="-4" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="-14" y1="-8" x2="-6" y2="-8" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
      </g>
    </g>
  );
}

export const RingVisualisation: React.FC<RingVisualisationProps> = ({
  settingId,
  shapeId,
  metalId,
  carat,
  engraving = '',
  viewMode = 'top',
  onViewModeChange,
  lang = 'en',
  compact = false,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const palette = METAL_PALETTES[metalId] ?? METAL_PALETTES['18k-yellow-gold'];
  const scale = getCaratScale(carat);
  const t = translations[lang].configurator;

  const isPaveBand = settingId === 'pave' || settingId === 'halo' || settingId === 'vintage';
  const hasHalo = settingId === 'halo' || settingId === 'vintage';
  const hasThreeStone = settingId === 'three-stone';
  const isBezel = settingId === 'bezel';
  const isCathedral = settingId === 'cathedral';
  const isHiddenHalo = settingId === 'hidden-halo';
  const isVintage = settingId === 'vintage';

  return (
    <div className="relative bg-[#F8F5EF] border border-champagne/50 flex flex-col justify-between overflow-hidden">
      {/* Top subtle bar */}
      {!compact && (
        <div className="flex items-center justify-between px-5 pt-4 pb-2 z-10">
          <span className="text-[10px] uppercase tracking-editorial text-stone">
            {t.illustrativeLabel}
          </span>
          {onViewModeChange && (
            <div className="inline-flex border border-champagne/70 bg-white/80">
              <button
                type="button"
                onClick={() => onViewModeChange('top')}
                className={`px-3 py-1 text-[10px] uppercase tracking-editorial transition-colors ${
                  viewMode === 'top'
                    ? 'bg-charcoal text-ivory'
                    : 'text-stone hover:text-charcoal'
                }`}
              >
                {t.topView}
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('profile')}
                className={`px-3 py-1 text-[10px] uppercase tracking-editorial transition-colors ${
                  viewMode === 'profile'
                    ? 'bg-charcoal text-ivory'
                    : 'text-stone hover:text-charcoal'
                }`}
              >
                {t.profileView}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main SVG Stage */}
      <div className={`w-full flex items-center justify-center ${compact ? 'h-48' : 'h-[340px] sm:h-[420px]'}`}>
        <svg
          viewBox="0 0 400 350"
          className="w-full h-full max-w-[440px]"
          role="img"
          aria-label={`${settingId} ${shapeId} ${carat}ct ${metalId} ring preview`}
        >
          <defs>
            <linearGradient id={`metalBand-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.dark} />
              <stop offset="32%" stopColor={palette.light} />
              <stop offset="58%" stopColor={palette.mid} />
              <stop offset="100%" stopColor={palette.dark} />
            </linearGradient>
            <linearGradient id={`metalVert-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.dark} />
              <stop offset="40%" stopColor={palette.light} />
              <stop offset="70%" stopColor={palette.mid} />
              <stop offset="100%" stopColor={palette.dark} />
            </linearGradient>
            <radialGradient id={`diamondGrad-${uid}`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#F2F4F7" />
              <stop offset="82%" stopColor="#DCE1E8" />
              <stop offset="100%" stopColor="#C4CBD4" />
            </radialGradient>
            <filter id={`softShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#242321" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* Subtle studio radial backdrop */}
          <ellipse cx="200" cy="272" rx="125" ry="18" fill="#E6DFD2" opacity="0.6" />

          {viewMode === 'top' ? (
            <g filter={`url(#softShadow-${uid})`}>
              {/* Horizontal Ring Band (Top-Down) */}
              <rect
                x="44"
                y="163"
                width="312"
                height="24"
                rx="12"
                fill={`url(#metalBand-${uid})`}
                stroke={palette.stroke}
                strokeWidth="0.9"
              />

              {/* Cathedral Tapered Shoulders */}
              {isCathedral && (
                <>
                  <path
                    d="M 110,163 Q 152,155 170,166 L 170,184 Q 152,195 110,187 Z"
                    fill={`url(#metalBand-${uid})`}
                    stroke={palette.stroke}
                    strokeWidth="0.8"
                  />
                  <path
                    d="M 290,163 Q 248,155 230,166 L 230,184 Q 248,195 290,187 Z"
                    fill={`url(#metalBand-${uid})`}
                    stroke={palette.stroke}
                    strokeWidth="0.8"
                  />
                </>
              )}

              {/* Vintage Milgrain Band Edge */}
              {isVintage && (
                <>
                  <line
                    x1="58"
                    y1="166"
                    x2="342"
                    y2="166"
                    stroke={palette.stroke}
                    strokeWidth="1.2"
                    strokeDasharray="2 3"
                  />
                  <line
                    x1="58"
                    y1="184"
                    x2="342"
                    y2="184"
                    stroke={palette.stroke}
                    strokeWidth="1.2"
                    strokeDasharray="2 3"
                  />
                </>
              )}

              {/* Pavé Melee Stones along the band */}
              {isPaveBand &&
                [72, 86, 100, 114, 128, 142, 258, 272, 286, 300, 314, 328].map((x) => (
                  <g key={x}>
                    <circle
                      cx={x}
                      cy="175"
                      r="4.2"
                      fill={`url(#diamondGrad-${uid})`}
                      stroke="#9CA3AF"
                      strokeWidth="0.7"
                    />
                    <circle cx={x - 1} cy="173.5" r="1.2" fill="#FFFFFF" />
                  </g>
                ))}

              {/* Three-Stone Side Diamonds */}
              {hasThreeStone && (
                <>
                  <g transform={`translate(${200 - 44 * scale}, 175) scale(${(scale * 0.55).toFixed(3)})`}>
                    <path
                      d="M -36,0 C -18,-14 -4,-20 12,-20 C 24,-20 32,-11 32,0 C 32,11 24,20 12,20 C -4,20 -18,14 -36,0 Z"
                      fill={`url(#diamondGrad-${uid})`}
                      stroke="#9BA3AE"
                      strokeWidth="1.2"
                    />
                    <circle cx="8" cy="0" r="9" fill="rgba(255,255,255,0.65)" />
                  </g>
                  <g transform={`translate(${200 + 44 * scale}, 175) scale(${(scale * 0.55).toFixed(3)})`}>
                    <path
                      d="M 36,0 C 18,-14 4,-20 -12,-20 C -24,-20 -32,-11 -32,0 C -32,11 -24,20 -12,20 C 4,20 18,14 36,0 Z"
                      fill={`url(#diamondGrad-${uid})`}
                      stroke="#9BA3AE"
                      strokeWidth="1.2"
                    />
                    <circle cx="-8" cy="0" r="9" fill="rgba(255,255,255,0.65)" />
                  </g>
                </>
              )}

              {/* Halo Melee Surround */}
              {hasHalo && (
                <g transform={`translate(200, 175) scale(${scale.toFixed(3)})`}>
                  <ellipse
                    rx={shapeId === 'round' || shapeId === 'asscher' || shapeId === 'princess' ? 44 : 38}
                    ry={shapeId === 'round' || shapeId === 'asscher' || shapeId === 'princess' ? 44 : 49}
                    fill={`url(#metalBand-${uid})`}
                    stroke={palette.stroke}
                    strokeWidth="1"
                  />
                  {Array.from({ length: 18 }).map((_, idx) => {
                    const angle = (idx / 18) * Math.PI * 2;
                    const rx =
                      shapeId === 'round' || shapeId === 'asscher' || shapeId === 'princess' ? 39 : 33;
                    const ry =
                      shapeId === 'round' || shapeId === 'asscher' || shapeId === 'princess' ? 39 : 44;
                    return (
                      <circle
                        key={idx}
                        cx={Math.cos(angle) * rx}
                        cy={Math.sin(angle) * ry}
                        r="3.8"
                        fill={`url(#diamondGrad-${uid})`}
                        stroke="#9CA3AF"
                        strokeWidth="0.6"
                      />
                    );
                  })}
                </g>
              )}

              {/* Bezel Collar */}
              {isBezel && (
                <g transform={`translate(200, 175) scale(${(scale * 1.12).toFixed(3)})`}>
                  {shapeId === 'round' ? (
                    <circle
                      r="36"
                      fill={`url(#metalVert-${uid})`}
                      stroke={palette.stroke}
                      strokeWidth="1.2"
                    />
                  ) : shapeId === 'emerald' || shapeId === 'radiant' || shapeId === 'princess' ? (
                    <rect
                      x="-30"
                      y="-40"
                      width="60"
                      height="80"
                      rx="6"
                      fill={`url(#metalVert-${uid})`}
                      stroke={palette.stroke}
                      strokeWidth="1.2"
                    />
                  ) : (
                    <ellipse
                      rx="31"
                      ry="42"
                      fill={`url(#metalVert-${uid})`}
                      stroke={palette.stroke}
                      strokeWidth="1.2"
                    />
                  )}
                </g>
              )}

              {/* Centre Diamond */}
              <DiamondShapeSvg shapeId={shapeId} scale={scale} uid={uid} />

              {/* Four Precision Claw Prongs (for non-bezel settings) */}
              {!isBezel && (
                <g transform={`translate(200, 175) scale(${scale.toFixed(3)})`}>
                  {[
                    [-22, -24],
                    [22, -24],
                    [22, 24],
                    [-22, 24],
                  ].map(([px, py], i) => (
                    <circle
                      key={i}
                      cx={px}
                      cy={py}
                      r="4.2"
                      fill={`url(#metalVert-${uid})`}
                      stroke={palette.stroke}
                      strokeWidth="0.9"
                    />
                  ))}
                </g>
              )}
            </g>
          ) : (
            /* PROFILE / GALLERY VIEW */
            <g filter={`url(#softShadow-${uid})`}>
              {/* Circular Ring Shank */}
              <circle
                cx="200"
                cy="200"
                r="82"
                fill="none"
                stroke={`url(#metalBand-${uid})`}
                strokeWidth="14"
              />
              <circle
                cx="200"
                cy="200"
                r="89"
                fill="none"
                stroke={palette.stroke}
                strokeWidth="0.9"
              />
              <circle
                cx="200"
                cy="200"
                r="75"
                fill="none"
                stroke={palette.stroke}
                strokeWidth="0.8"
              />

              {/* Cathedral Arches in Profile */}
              {isCathedral && (
                <>
                  <path
                    d="M 134,152 Q 162,102 184,96"
                    fill="none"
                    stroke={`url(#metalBand-${uid})`}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 266,152 Q 238,102 216,96"
                    fill="none"
                    stroke={`url(#metalBand-${uid})`}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* Gallery Basket */}
              <path
                d={`M ${200 - 26 * scale},86 L ${200 - 15 * scale},118 L ${200 + 15 * scale},118 L ${200 + 26 * scale},86`}
                fill="none"
                stroke={`url(#metalVert-${uid})`}
                strokeWidth="5"
                strokeLinejoin="round"
              />

              {/* Hidden Halo Melee Bar in Profile */}
              {(isHiddenHalo || hasHalo) && (
                <g>
                  <line
                    x1={200 - 24 * scale}
                    y1="96"
                    x2={200 + 24 * scale}
                    y2="96"
                    stroke={palette.mid}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                  {[-18, -11, -4, 4, 11, 18].map((dx) => (
                    <circle
                      key={dx}
                      cx={200 + dx * scale}
                      cy="96"
                      r="2.4"
                      fill="#FFFFFF"
                      stroke="#9CA3AF"
                      strokeWidth="0.5"
                    />
                  ))}
                </g>
              )}

              {/* Side-Profile Diamond Pavilion & Crown */}
              <g transform={`translate(200, 86) scale(${scale.toFixed(3)})`}>
                {/* Pavilion */}
                <polygon
                  points="-32,0 32,0 0,27"
                  fill={`url(#diamondGrad-${uid})`}
                  stroke="#9BA3AE"
                  strokeWidth="1.1"
                />
                {/* Crown */}
                <polygon
                  points="-32,0 -21,-13 21,-13 32,0"
                  fill="#FFFFFF"
                  stroke="#9BA3AE"
                  strokeWidth="1.1"
                />
                <line x1="-21" y1="-13" x2="0" y2="27" stroke="rgba(130,140,155,0.4)" strokeWidth="0.8" />
                <line x1="21" y1="-13" x2="0" y2="27" stroke="rgba(130,140,155,0.4)" strokeWidth="0.8" />
                <line x1="0" y1="-13" x2="0" y2="27" stroke="rgba(130,140,155,0.35)" strokeWidth="0.7" />
              </g>

              {/* Engraving preview inside the lower band */}
              {engraving.trim() && (
                <text
                  x="200"
                  y="268"
                  textAnchor="middle"
                  className="font-serif italic fill-stone text-[11px] tracking-wider"
                >
                  “{engraving.trim()}”
                </text>
              )}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Scale & Spec Caption */}
      {!compact && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-champagne/40 bg-white/50 text-[11px] text-stone">
          <span>
            {carat.toFixed(2)} ct · {shapeId.toUpperCase()}
          </span>
          <span className="uppercase tracking-editorial text-[10px]">
            {metalId.replace(/-/g, ' ')}
          </span>
        </div>
      )}
    </div>
  );
};
