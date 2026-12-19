import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size?: number; color?: string };

export function MenuLinesIcon({ size = 22, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 7h16M4 12h16M4 17h16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function SearchIcon({ size = 24, color = '#FFFFFF', strokeWidth = 2.2 }: P & { strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth={strokeWidth} fill="none" />
      <Path d="M15.5 15.5L21 21" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function ScanIcon({ size = 24, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4M4 12h16"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function BackIcon({ size = 24, color = '#333333' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 5l-7 7 7 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 16, color = '#B3B6BF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function FilterIcon({ size = 22, color = '#8A8E99' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 7h14M8 12h8M11 17h2" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </Svg>
  );
}

export function PlusIcon({ size = 22, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    </Svg>
  );
}

export function HomeTabIcon({ size = 26, color = '#9AA0A6' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M14 3.5L3.5 12v11h7v-6.5h7V23h7V12L14 3.5z" fill={color} />
    </Svg>
  );
}

export function CustomersTabIcon({ size = 26, color = '#9AA0A6' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Rect x="4" y="9" width="20" height="15" rx="3.5" fill={color} />
      <Path d="M10 9V7a3 3 0 016 0v2" stroke={color} strokeWidth="2.4" fill="none" />
      <Rect x="11" y="14" width="6" height="2.4" rx="1.2" fill="#FFFFFF" />
    </Svg>
  );
}

export function ContactsTabIcon({ size = 26, color = '#9AA0A6' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx="10" cy="10" r="4.2" fill={color} />
      <Path d="M2.5 24c0-4.6 3.3-7.4 7.5-7.4s7.5 2.8 7.5 7.4H2.5z" fill={color} />
      <Circle cx="19.5" cy="11" r="3.4" fill={color} opacity="0.8" />
      <Path d="M17 24c0-3.6 1.8-5.8 4.4-5.8 2.4 0 4.1 2 4.1 5.8H17z" fill={color} opacity="0.8" />
    </Svg>
  );
}

// White glyphs used inside the colored "销售工具" tiles.
export function LeadGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="4" y="4" width="6" height="16" rx="3" fill={color} />
      <Path d="M12 12l7-6 1.6 2.2-5.6 5L12 12z" fill={color} />
    </Svg>
  );
}

export function PlanGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="4" y="5" width="16" height="15" rx="3" fill={color} />
      <Rect x="7" y="9" width="10" height="8" rx="1.5" fill="#7C6CF5" />
      <Rect x="8" y="3" width="2.4" height="4" rx="1.2" fill={color} />
      <Rect x="13.6" y="3" width="2.4" height="4" rx="1.2" fill={color} />
    </Svg>
  );
}

export function FollowGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="4" y="7" width="16" height="13" rx="3" fill={color} />
      <Rect x="8" y="4" width="8" height="3" rx="1.5" fill={color} />
      <Path d="M8 12h8M8 16h5" stroke="#F47C7C" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function BellGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 16c1.2-1.2 1.6-3 1.6-5.2 0-3 1.8-5.3 4.4-5.3s4.4 2.3 4.4 5.3c0 2.2.4 4 1.6 5.2H6z" fill={color} />
      <Circle cx="12" cy="19" r="2" fill={color} />
      <Rect x="11" y="2.5" width="2" height="3" rx="1" fill={color} />
    </Svg>
  );
}

export function BookGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 5.5c2.6-.8 5.2-.5 7.2.9v13c-2-1.4-4.6-1.7-7.2-.9v-13z" fill={color} />
      <Path d="M20 5.5c-2.6-.8-5.2-.5-7.2.9v13c2-1.4 4.6-1.7 7.2-.9v-13z" fill={color} />
    </Svg>
  );
}

export function PinGlyph({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5c-3.9 0-7 3-7 6.9 0 5 7 12.1 7 12.1s7-7.1 7-12.1c0-3.9-3.1-6.9-7-6.9z" fill={color} />
      <Circle cx="12" cy="9.4" r="2.6" fill="#F5B43C" />
    </Svg>
  );
}

export function MapPinSmall({ size = 16, color = '#9AA0A6' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5c-3.9 0-7 3-7 6.9 0 5 7 12.1 7 12.1s7-7.1 7-12.1c0-3.9-3.1-6.9-7-6.9z" fill="none" stroke={color} strokeWidth="1.8" />
      <Circle cx="12" cy="9.4" r="2.4" fill="none" stroke={color} strokeWidth="1.8" />
    </Svg>
  );
}

export function ClipboardIcon({ size = 22, color = '#666A75' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="5" y="5" width="14" height="16" rx="2.5" stroke={color} strokeWidth="1.8" fill="none" />
      <Rect x="9" y="3" width="6" height="4" rx="1.5" fill={color} />
      <Path d="M9 11h6M9 15h4" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

export function CheckCircleIcon({ size = 22, color = '#2DBE88' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="10" fill={color} />
      <Path d="M7 12.3l3.4 3.4L17 9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function CircleOutlineIcon({ size = 22, color = '#C4C8D2' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="1.8" fill="none" />
    </Svg>
  );
}

export function PhoneIcon({ size = 20, color = '#1677FF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M6.6 3.8l3 .3c.5.1.9.4 1 1l.7 3c.1.5-.1 1-.5 1.3L9.2 10.8a13.5 13.5 0 004 4l1.4-1.6c.3-.4.8-.6 1.3-.5l3 .7c.6.1 1 .5 1 1l.3 3c.1.8-.5 1.5-1.3 1.6C10.9 20 4 13.1 3.8 5.1c0-.8.7-1.4 1.5-1.3h1.3z"
        fill={color}
      />
    </Svg>
  );
}

export function UserBadgeIcon({ size = 26, color = '#FFFFFF' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx="14" cy="14" r="13" fill="rgba(255,255,255,0.22)" />
      <Circle cx="14" cy="11" r="4.3" fill={color} />
      <Path d="M6 23c0-4.4 3.5-7 8-7s8 2.6 8 7H6z" fill={color} />
    </Svg>
  );
}
