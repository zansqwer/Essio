/* Game-asset style icons: glossy, rounded, soft-shaded SVGs that replace the
   emoji throughout Essio. Each bakes its own gradients + a specular highlight
   for a 3D-render feel. Drop shadow comes from the shared `.gi` class. */

interface IconProps {
  size?: number;
  className?: string;
}

function svgProps(size: number, className?: string) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    className: `gi ${className ?? ''}`.trim(),
    xmlns: 'http://www.w3.org/2000/svg',
  };
}

export function SwordIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient id="sw-blade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2f6fb" />
          <stop offset="0.45" stopColor="#b9c7d8" />
          <stop offset="1" stopColor="#6d7f95" />
        </linearGradient>
        <linearGradient id="sw-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#d8881f" />
        </linearGradient>
        <linearGradient id="sw-grip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7b4a2c" />
          <stop offset="1" stopColor="#46271a" />
        </linearGradient>
      </defs>
      <path d="M32 4 L38 16 L36 42 L28 42 L26 16 Z" fill="url(#sw-blade)" />
      <path d="M32 4 L26 16 L28 42 L31 42 L31 6 Z" fill="#ffffff" opacity="0.3" />
      <rect x="13" y="41" width="38" height="7" rx="3.5" fill="url(#sw-gold)" />
      <circle cx="16" cy="44.5" r="3.4" fill="url(#sw-gold)" />
      <circle cx="48" cy="44.5" r="3.4" fill="url(#sw-gold)" />
      <rect x="29" y="48" width="6" height="11" rx="2.4" fill="url(#sw-grip)" />
      <path d="M30 50 L34 53 M30 53 L34 56" stroke="#2c160e" strokeWidth="1" opacity="0.5" />
      <circle cx="32" cy="61" r="3.4" fill="url(#sw-gold)" />
      <circle cx="30.5" cy="59.5" r="1" fill="#fff4cf" opacity="0.8" />
    </svg>
  );
}

export function OrbIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <radialGradient id="orb-glass" cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#d6fbf5" />
          <stop offset="0.45" stopColor="#2ee6d6" />
          <stop offset="0.8" stopColor="#0f9a8f" />
          <stop offset="1" stopColor="#0a5d57" />
        </radialGradient>
        <linearGradient id="orb-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#cf821c" />
        </linearGradient>
      </defs>
      <path d="M18 44 Q32 56 46 44 L43 50 Q32 58 21 50 Z" fill="url(#orb-gold)" />
      <ellipse cx="32" cy="46" rx="13" ry="3.4" fill="#a8650f" opacity="0.6" />
      <circle cx="32" cy="28" r="19" fill="url(#orb-glass)" />
      <ellipse cx="25" cy="19" rx="7.5" ry="4.5" fill="#ffffff" opacity="0.55" transform="rotate(-28 25 19)" />
      <circle cx="39" cy="34" r="2" fill="#eafffb" opacity="0.7" />
      <circle cx="36" cy="40" r="1.1" fill="#eafffb" opacity="0.5" />
    </svg>
  );
}

export function FlameIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <radialGradient id="fl-outer" cx="0.5" cy="0.75" r="0.75">
          <stop offset="0" stopColor="#ffe24a" />
          <stop offset="0.5" stopColor="#ff8a1e" />
          <stop offset="1" stopColor="#ff3b1f" />
        </radialGradient>
        <radialGradient id="fl-inner" cx="0.5" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="1" stopColor="#ff9a2e" />
        </radialGradient>
      </defs>
      <path
        d="M32 6 C 24 18 18 24 18 36 C 18 47 25 55 32 55 C 39 55 46 47 46 36 C 46 30 42 27 40 22 C 39 28 35 27 36 20 C 36 14 33 10 32 6 Z"
        fill="url(#fl-outer)"
      />
      <path
        d="M32 23 C 28 31 26 34 26 40 C 26 46 29 50 32 50 C 35 50 38 46 38 40 C 38 35 35 33 34 29 C 33 33 31 31 32 23 Z"
        fill="url(#fl-inner)"
      />
    </svg>
  );
}

export function TomeIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient id="tm-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3ad6c8" />
          <stop offset="1" stopColor="#118b82" />
        </linearGradient>
        <linearGradient id="tm-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#cf821c" />
        </linearGradient>
      </defs>
      <g transform="rotate(-7 32 32)">
        <rect x="20" y="15" width="28" height="37" rx="3" fill="#f2e9d2" />
        <rect x="20" y="15" width="28" height="37" rx="3" fill="none" stroke="#d8cca8" strokeWidth="1" />
        <rect x="14" y="12" width="30" height="40" rx="4" fill="url(#tm-cover)" />
        <rect x="14" y="12" width="7" height="40" rx="3" fill="#0d6f68" />
        <path d="M29 24 L37 32 L29 40 L21 32 Z" fill="url(#tm-gold)" />
        <path d="M29 24 L37 32 L29 32 Z" fill="#fff4cf" opacity="0.35" />
        <rect x="14" y="12" width="13" height="14" rx="4" fill="#ffffff" opacity="0.12" />
      </g>
    </svg>
  );
}

export function MaskIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient id="mk-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe06a" />
          <stop offset="1" stopColor="#ef9f18" />
        </linearGradient>
      </defs>
      <path
        d="M32 11 C 45 11 51 20 51 32 C 51 45 42 55 32 55 C 22 55 13 45 13 32 C 13 20 19 11 32 11 Z"
        fill="url(#mk-face)"
      />
      <path d="M30 15 C 22 16 17 22 16 31 C 21 24 26 20 32 19 Z" fill="#ffffff" opacity="0.28" />
      <path d="M20 29 Q25 23 31 28" fill="none" stroke="#7a4a0a" strokeWidth="3" strokeLinecap="round" />
      <path d="M33 28 Q39 23 44 29" fill="none" stroke="#7a4a0a" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 37 Q32 49 42 37 Q32 43 22 37 Z" fill="#7a4a0a" />
      <path d="M24 38 Q32 44 40 38" fill="none" stroke="#ffd56a" strokeWidth="1.4" opacity="0.6" />
    </svg>
  );
}

export function SkullIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <radialGradient id="sk-bone" cx="0.4" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#ffd0e2" />
          <stop offset="0.55" stopColor="#ff7aae" />
          <stop offset="1" stopColor="#e8276e" />
        </radialGradient>
      </defs>
      <path
        d="M32 8 C 45 8 52 18 52 30 C 52 38 48 42 44 45 L44 50 C 44 53 41 55 38 55 L26 55 C 23 55 20 53 20 50 L20 45 C 16 42 12 38 12 30 C 12 18 19 8 32 8 Z"
        fill="url(#sk-bone)"
      />
      <ellipse cx="23.5" cy="31" rx="6" ry="7" fill="#69032f" />
      <ellipse cx="40.5" cy="31" rx="6" ry="7" fill="#69032f" />
      <ellipse cx="21.5" cy="29" rx="2" ry="2.6" fill="#ff9ec4" opacity="0.7" />
      <ellipse cx="38.5" cy="29" rx="2" ry="2.6" fill="#ff9ec4" opacity="0.7" />
      <path d="M32 37 L35.5 44 L28.5 44 Z" fill="#69032f" />
      <g stroke="#c11a5c" strokeWidth="1.4">
        <path d="M25 50 L25 55" />
        <path d="M29 51 L29 56" />
        <path d="M33 51 L33 56" />
        <path d="M37 50 L37 55" />
      </g>
      <ellipse cx="22" cy="18" rx="6" ry="3.5" fill="#ffffff" opacity="0.4" transform="rotate(-30 22 18)" />
    </svg>
  );
}

export function ShadesIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient id="sh-lens" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#3a414c" />
          <stop offset="1" stopColor="#0b0e13" />
        </linearGradient>
        <linearGradient id="sh-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#cf821c" />
        </linearGradient>
      </defs>
      <path d="M30 30 Q32 26 34 30" fill="none" stroke="url(#sh-gold)" strokeWidth="3" />
      <path d="M9 28 L13 30 M55 28 L51 30" stroke="url(#sh-gold)" strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="27" width="19" height="14" rx="6" fill="url(#sh-lens)" stroke="url(#sh-gold)" strokeWidth="2" />
      <rect x="34" y="27" width="19" height="14" rx="6" fill="url(#sh-lens)" stroke="url(#sh-gold)" strokeWidth="2" />
      <path d="M14 31 L22 31" stroke="#aeb6c2" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M37 31 L45 31" stroke="#aeb6c2" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function ScrollIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient id="sc-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4fbf9" />
          <stop offset="1" stopColor="#cfe6e1" />
        </linearGradient>
        <linearGradient id="sc-roll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4f2" />
          <stop offset="1" stopColor="#a8c2bc" />
        </linearGradient>
      </defs>
      <rect x="17" y="18" width="30" height="28" fill="url(#sc-paper)" />
      <g stroke="#5fa39a" strokeWidth="2" strokeLinecap="round" opacity="0.65">
        <path d="M23 26 L41 26" />
        <path d="M23 32 L41 32" />
        <path d="M23 38 L35 38" />
      </g>
      <rect x="13" y="12" width="38" height="9" rx="4.5" fill="url(#sc-roll)" />
      <rect x="13" y="43" width="38" height="9" rx="4.5" fill="url(#sc-roll)" />
      <ellipse cx="16" cy="16.5" rx="2" ry="3.4" fill="#7fa8a1" />
      <ellipse cx="16" cy="47.5" rx="2" ry="3.4" fill="#7fa8a1" />
    </svg>
  );
}

export function GearIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <radialGradient id="gr-steel" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="0.6" stopColor="#9aa7b6" />
          <stop offset="1" stopColor="#5a6675" />
        </radialGradient>
      </defs>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect
          key={i}
          x="29"
          y="3"
          width="6"
          height="11"
          rx="2"
          fill="url(#gr-steel)"
          transform={`rotate(${i * 45} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="16" fill="url(#gr-steel)" />
      <circle cx="32" cy="32" r="16" fill="none" stroke="#46505d" strokeWidth="1.5" opacity="0.5" />
      <circle cx="32" cy="32" r="6.5" fill="#10141a" />
      <circle cx="27" cy="27" r="4" fill="#ffffff" opacity="0.25" />
    </svg>
  );
}

import type { ReactElement } from 'react';
import type { RoomId } from './types';

export const ROOM_ICONS: Record<RoomId, (p: IconProps) => ReactElement> = {
  meltingDown: FlameIcon,
  arguing: TomeIcon,
  funny: MaskIcon,
  attacking: SkullIcon,
};
