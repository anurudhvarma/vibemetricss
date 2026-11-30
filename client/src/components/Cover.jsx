import { useId } from 'react';
import { hueFrom } from '../utils.js';

/** Generated "road into the hills" artwork for drive posts without a photo. */
export default function Cover({ post, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const h = post.hue ?? hueFrom(post.id);
  const coastal = /coast|beach|sea\b|ECR/i.test(`${post.title} ${post.body}`);
  return (
    <svg className={`cover ${className}`} viewBox="0 0 400 175" preserveAspectRatio="xMidYMid slice" role="img" aria-label={post.title}>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`hsl(${h} 60% 14%)`} />
          <stop offset="0.65" stopColor={`hsl(${(h + 35) % 360} 75% 45%)`} />
          <stop offset="1" stopColor={`hsl(${(h + 55) % 360} 90% 65%)`} />
        </linearGradient>
      </defs>
      <rect width="400" height="175" fill={`url(#sky${uid})`} />
      <circle cx="285" cy="100" r="26" fill={`hsl(${(h + 60) % 360} 100% 78%)`} opacity="0.9" />
      {coastal ? (
        <>
          <rect y="112" width="400" height="63" fill={`hsl(${(h + 190) % 360} 45% 22%)`} />
          <path d="M0 122 h400" stroke={`hsl(${(h + 60) % 360} 100% 80%)`} strokeOpacity="0.35" strokeWidth="2" />
          <path d="M0 140 C 90 130, 140 145, 210 135 S 330 120, 400 130 L400 175 L0 175Z" fill={`hsl(${h} 30% 10%)`} />
        </>
      ) : (
        <>
          <path d="M0 112 L55 72 L105 104 L170 50 L240 108 L300 70 L355 102 L400 82 L400 175 L0 175Z" fill={`hsl(${h} 35% 18%)`} />
          <path d="M0 130 L80 98 L150 124 L230 90 L310 128 L400 106 L400 175 L0 175Z" fill={`hsl(${h} 30% 10%)`} />
        </>
      )}
      <path d="M140 175 C 185 150, 240 144, 215 126 C 200 115, 214 110, 222 105 L227 105 C 222 112, 210 118, 226 129 C 255 148, 225 160, 260 175Z" fill="#15171b" />
      <path d="M200 175 C 222 158, 238 148, 221 131 C 212 122, 220 114, 224.5 107" fill="none" stroke="#ffd36b" strokeWidth="1.6" strokeDasharray="6 7" opacity="0.8" />
    </svg>
  );
}
