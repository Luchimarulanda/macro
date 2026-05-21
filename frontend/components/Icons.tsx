import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Polyline } from 'react-native-svg';

interface Props {
  size?: number;
  color?: string;
}

export function HomeIcon({ size = 24, color = '#ffffff' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 22V12h6v10"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LogoutIcon({ size = 24, color = '#ffffff' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points="16,17 21,12 16,7"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Line
        x1="21" y1="12" x2="9" y2="12"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ChartIcon({ size = 24, color = '#ffffff' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="6"  y1="20" x2="6"  y2="14" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="12" y1="20" x2="12" y2="4"  stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="18" y1="20" x2="18" y2="10" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

export function LightbulbIcon({ size = 24, color = '#ffffff' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 21h6M12 3a6 6 0 0 1 3.75 10.67c-.5.45-.75 1.1-.75 1.83V18H9v-2.5c0-.73-.25-1.38-.75-1.83A6 6 0 0 1 12 3z"
        stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      />
      <Line x1="9" y1="18" x2="15" y2="18" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
    </Svg>
  );
}

export function HistoryIcon({ size = 24, color = '#ffffff' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.75} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function FootprintIcon({ size = 40, color = '#ffffff' }: Props) {
  const w = size;
  const h = size * 1.5;
  return (
    <Svg width={w} height={h} viewBox="0 0 40 60" fill={color}>
      {/* Main sole */}
      <Path d="M20 57 C12 57 9 50 9 43 C9 35 13 27 18 22 C19 21 20 19 20 16 L20 10 C20 7 21 5 22 5 C23 5 24 7 24 10 L24 16 C24 19 25 21 26 22 C31 27 35 35 35 43 C35 50 32 57 24 57 Z" />
      {/* Big toe */}
      <Ellipse cx="13" cy="14" rx="4.5" ry="5.5" />
      {/* 2nd toe */}
      <Ellipse cx="20" cy="9"  rx="3.5" ry="4.5" />
      {/* 3rd toe */}
      <Ellipse cx="26" cy="9"  rx="3"   ry="4"   />
      {/* 4th toe */}
      <Ellipse cx="32" cy="12" rx="2.5" ry="3.5" />
      {/* Little toe */}
      <Ellipse cx="36" cy="18" rx="2"   ry="3"   />
    </Svg>
  );
}
