import { useId } from 'react';
import heroHunzaImg from '../../assets/images/hero-hunza.jpg';
import skarduLakeImg from '../../assets/images/skardu-lake.jpg';
import fairyMeadowsImg from '../../assets/images/fairy-meadows.jpg';
import lahoreHeritageImg from '../../assets/images/lahore-heritage.jpg';
import luxuryHotelImg from '../../assets/images/luxury-hotel.jpg';
import swatValleyImg from '../../assets/images/swat-valley.jpg';
import './ScenicArt.css';

const PHOTO_MAP = {
  hunza: heroHunzaImg,
  skardu: skarduLakeImg,
  'fairy-meadows': fairyMeadowsImg,
  lahore: lahoreHeritageImg,
  'luxury-hotel': luxuryHotelImg,
  swat: swatValleyImg,
  kashmir: swatValleyImg,
  expedition: heroHunzaImg,
};

const THEME_PALETTES = {
  swat: {
    skyTop: '#0d3229',
    skyBottom: '#3c7a62',
    sun: '#f5d489',
    farPeak: '#295b49',
    midPeak: '#1c4738',
    frontRidge: '#102e23',
    water: '#2b8a78',
    variant: 'alpine',
  },
  coast: {
    skyTop: '#1b3147',
    skyBottom: '#d48d56',
    sun: '#ffe3a8',
    farPeak: '#9c6240',
    midPeak: '#75472f',
    frontRidge: '#4a2c1e',
    water: '#1e6e85',
    variant: 'coast',
  },
  kashmir: {
    skyTop: '#0c302b',
    skyBottom: '#2b6f60',
    sun: '#f7dba0',
    farPeak: '#215447',
    midPeak: '#163d33',
    frontRidge: '#0c2720',
    water: '#248073',
    variant: 'alpine',
  },
  deosai: {
    skyTop: '#192a51',
    skyBottom: '#4e6fa8',
    sun: '#fff1c9',
    farPeak: '#354d7d',
    midPeak: '#273a61',
    frontRidge: '#1c4435',
    water: '#3d79a6',
    variant: 'mountains',
  },
};

/**
 * Renders curated photorealistic Pakistan photography when available for a theme,
 * with crisp vector artwork fallback for remaining regions.
 */
export function ScenicArt({
  theme = 'hunza',
  alt = 'Pakistan landscape',
  className = '',
  height = 220,
  priority = false,
}) {
  const uid = useId().replace(/:/g, '');
  const photoSrc = PHOTO_MAP[theme];

  if (photoSrc) {
    return (
      <div className={`scenic-art ${className}`.trim()} style={{ height }}>
        <img
          src={photoSrc}
          alt={alt}
          className="scenic-art__img"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
        />
      </div>
    );
  }

  const p = THEME_PALETTES[theme] || THEME_PALETTES.swat;

  return (
    <div className={`scenic-art ${className}`.trim()} style={{ height }} aria-hidden="true">
      <svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" className="scenic-art__svg">
        <defs>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="100%" stopColor={p.skyBottom} />
          </linearGradient>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={p.sun} stopOpacity="0.85" />
            <stop offset="100%" stopColor={p.sun} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="600" height="320" fill={`url(#sky-${uid})`} />
        <circle cx="440" cy="88" r="95" fill={`url(#glow-${uid})`} />
        <circle cx="440" cy="88" r="28" fill={p.sun} opacity="0.92" />

        {p.variant === 'coast' ? (
          <>
            <path d="M0 190 L90 140 L170 168 L260 120 L345 178 L420 155 L600 205 L600 250 L0 250 Z" fill={p.farPeak} />
            <path d="M0 215 L140 165 L230 205 L330 185 L430 225 L600 210 L600 260 L0 260 Z" fill={p.midPeak} />
            <rect x="0" y="238" width="600" height="82" fill={p.water} />
            <path d="M0 262 Q150 248 300 264 T600 258 L600 320 L0 320 Z" fill={p.frontRidge} opacity="0.65" />
          </>
        ) : (
          <>
            <path
              d="M0 220 L80 125 L165 182 L265 82 L365 172 L455 102 L545 162 L600 132 L600 320 L0 320 Z"
              fill={p.farPeak}
            />
            <path d="M265 82 L292 115 L268 109 L248 122 L235 112 Z" fill="#ffffff" opacity="0.72" />
            <path d="M455 102 L482 132 L457 125 L438 136 L427 128 Z" fill="#ffffff" opacity="0.65" />
            <path
              d="M0 245 L110 158 L215 218 L325 142 L430 212 L525 168 L600 218 L600 320 L0 320 Z"
              fill={p.midPeak}
            />
            <path d="M0 252 Q240 232 600 255 L600 320 L0 320 Z" fill={p.water} opacity="0.88" />
            <path d="M0 278 Q180 255 370 282 T600 268 L600 320 L0 320 Z" fill={p.frontRidge} />
          </>
        )}
      </svg>
    </div>
  );
}
