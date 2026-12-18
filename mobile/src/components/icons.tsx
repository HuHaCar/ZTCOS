import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = { size?: number; color?: string };

export function LogoMark({ size = 44 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {/* Stylized Z route inside the brand gradient square */}
      <Path d="M13 15h22L16 33h20" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx="35" cy="15" r="3.4" fill="#FFFFFF" />
      <Circle cx="13" cy="33" r="3.4" fill="#FFB547" />
    </Svg>
  );
}

export function UserIcon({ size = 20, color = '#9AA0A6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="4" fill={color} />
      <Path d="M4 20.5c0-4.2 3.6-6.8 8-6.8s8 2.6 8 6.8H4z" fill={color} />
    </Svg>
  );
}

export function LockIcon({ size = 20, color = '#9AA0A6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="4.5" y="10" width="15" height="11" rx="3" fill={color} />
      <Path d="M8 10V7.5a4 4 0 118 0V10" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Circle cx="12" cy="15.2" r="1.7" fill="#FFFFFF" />
    </Svg>
  );
}

export function EyeIcon({ size = 21, color = '#9AA0A6', crossed = false }: IconProps & { crossed?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" stroke={color} strokeWidth="1.8" fill="none" />
      <Circle cx="12" cy="12" r="2.9" fill={color} />
      {crossed ? <Path d="M4 4l16 16" stroke={color} strokeWidth="2" strokeLinecap="round" /> : null}
    </Svg>
  );
}

export function UserOutlineIcon({ size = 22, color = '#9AA0A6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="3.6" stroke={color} strokeWidth="1.8" fill="none" />
      <Path d="M4.5 20.2c0-4 3.5-6.3 7.5-6.3s7.5 2.3 7.5 6.3H4.5z" stroke={color} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

export function LockOutlineIcon({ size = 22, color = '#9AA0A6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="4.8" y="10.2" width="14.4" height="10.2" rx="2.6" stroke={color} strokeWidth="1.8" fill="none" />
      <Path d="M8.2 10.2V7.8a3.8 3.8 0 017.6 0v2.4" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <Circle cx="12" cy="15.2" r="1.5" fill={color} />
    </Svg>
  );
}

export function EyeOutlineIcon({ size = 23, color = '#B0B4BF', crossed = true }: IconProps & { crossed?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M2.6 12S6.1 6 12 6s9.4 6 9.4 6-3.5 6-9.4 6S2.6 12 2.6 12z" stroke={color} strokeWidth="1.7" fill="none" />
      <Circle cx="12" cy="12" r="2.7" stroke={color} strokeWidth="1.7" fill="none" />
      {crossed ? <Path d="M4.5 4.5l15 15" stroke={color} strokeWidth="1.9" strokeLinecap="round" /> : null}
    </Svg>
  );
}

export function ShieldIcon({ size = 14, color = '#8E96A8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5l8 3.2v6.8c0 5.3-3.4 9.1-8 11-4.6-1.9-8-5.7-8-11V5.7l8-3.2z" fill={color} />
      <Path d="M8.4 12.2l2.6 2.6 4.8-5.2" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
