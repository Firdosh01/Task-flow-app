import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '../theme';

export type IconName =
  | 'back' | 'forward' | 'briefcase' | 'person' | 'book' | 'dumbbell' | 'calendar' | 'home' | 'document' | 'people'
  | 'plus' | 'clock' | 'dropdown' | 'dots' | 'check' | 'trash' | 'edit' | 'search' | 'close' | 'chevronLeft' | 'chevronRight'
  | 'mail' | 'lock' | 'eye' | 'eyeOff' | 'logout' | 'refresh' | 'vibrate' | 'user';

type Props = { name: IconName; size?: number; color?: string; accent?: string };

/**
 * Hand drawn to match the rounded, filled icon style of the design.
 * `accent` is the softer second tone on two-tone icons.
 */
export function Icon({ name, size = 24, color = colors.ink, accent }: Props) {
  const soft = accent ?? color;
  const softOpacity = accent ? 1 : 0.45;
  const stroke = { stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'back' && (
        <>
          <Path d="M2.3 10.3 9.6 4.6c1.4-1 3.1-.2 3.3 1.5.3 1.9.4 3.9.4 5.9s-.1 4-.4 5.9c-.2 1.7-1.9 2.5-3.3 1.5l-7.3-5.7c-1.1-.9-1.1-2.5 0-3.4Z" fill={color} />
          <Rect x="14.8" y="10.3" width="8.4" height="3.4" rx="1.7" fill={color} />
        </>
      )}
      {name === 'forward' && (
        <>
          <Path d="M21.7 10.3 14.4 4.6c-1.4-1-3.1-.2-3.3 1.5-.3 1.9-.4 3.9-.4 5.9s.1 4 .4 5.9c.2 1.7 1.9 2.5 3.3 1.5l7.3-5.7c1.1-.9 1.1-2.5 0-3.4Z" fill={color} />
          <Rect x=".8" y="10.3" width="8.4" height="3.4" rx="1.7" fill={color} />
        </>
      )}
      {name === 'briefcase' && (
        <>
          <Path d="M8 6.5V5.2C8 3.7 9.2 2.500 10.700 2.500h2.600C14.800 2.500 16 3.7 16 5.2v1.3h-2V5.3c0-.4-.3-.8-.8-.8h-2.400c-.5 0-.8.4-.8.8v1.2H8Z" fill={color} />
          <Path d="M3 9.500C3 7.800 4.3 6.500 6 6.500h12c1.7 0 3 1.3 3 3v1.300c0 .8-.5 1.500-1.2 1.800l-4.3 1.6v-.7c0-.8-.7-1.500-1.500-1.500h-4c-.8 0-1.500.7-1.500 1.500v.7l-4.3-1.600C3.500 12.300 3 11.600 3 10.800V9.5Z" fill={color} />
          <Path d="M3.500 14.200 8.500 16v.3c0 .8.7 1.500 1.500 1.500h4c.8 0 1.500-.7 1.500-1.500V16l5-1.800v3.8c0 2-1.3 3.500-3.500 3.500H7c-2.2 0-3.5-1.500-3.5-3.500v-3.800Z" fill={color} />
          <Rect x="10" y="13" width="4" height="3.300" rx="1" fill={color} />
        </>
      )}
      {name === 'person' && (
        <>
          <Path d="M9.8 2.300c1.400-.8 3-.8 4.4 0l5.6 3.2c1.400.8 2.2 2.2 2.2 3.800v5.4c0 1.6-.8 3-2.200 3.800l-5.6 3.2c-1.400.8-3 .8-4.4 0l-5.6-3.200C2.800 17.700 2 16.300 2 14.700V9.300c0-1.6.8-3 2.2-3.800l5.6-3.2Z" fill={color} />
          <Circle cx="12" cy="9" r="2.700" fill={colors.white} />
          <Path d="M7.3 16c0-2 2.1-3.200 4.7-3.200s4.7 1.2 4.7 3.2c0 .7-.6 1.1-1.3 1.1H8.6c-.7 0-1.3-.4-1.3-1.1Z" fill={colors.white} />
        </>
      )}
      {name === 'book' && (
        <>
          <Path d="M2.5 5.200c0-1.400 1.200-2.3 2.600-2 2.3.5 4.3 1.300 5.9 2.400v15.2c-1.800-1-3.9-1.700-6.2-2.100-1.300-.2-2.3-1.200-2.3-2.500v-11Z" fill={color} />
          <Path d="M21.500 5.200c0-1.400-1.200-2.3-2.6-2-2.3.5-4.3 1.300-5.9 2.400v15.2c1.800-1 3.9-1.700 6.200-2.100 1.300-.2 2.3-1.200 2.3-2.5v-11Z" fill={color} />
          <Path d="M5 8.500h3.500M5 12h3.500" stroke={colors.white} strokeWidth="1.700" strokeLinecap="round" />
        </>
      )}
      {name === 'dumbbell' && (
        <>
          <Rect x="1" y="9" width="3" height="6" rx="1.500" fill={color} />
          <Rect x="4.5" y="5.500" width="4" height="13" rx="2" fill={color} />
          <Rect x="8" y="10.500" width="8" height="3" fill={color} />
          <Rect x="15.500" y="5.500" width="4" height="13" rx="2" fill={color} />
          <Rect x="20" y="9" width="3" height="6" rx="1.500" fill={color} />
        </>
      )}
      {name === 'calendar' && (
        <>
          <Path d="M2.500 10h19v7.500c0 3-2 4.5-4.5 4.5H7c-2.500 0-4.500-1.500-4.500-4.500V10Z" fill={soft} opacity={softOpacity} />
          <Path d="M2.500 9c0-3 2-5 4.5-5h10c2.500 0 4.5 2 4.500 5v.3h-19V9Z" fill={color} />
          <Path d="M8 2v4M16 2v4" stroke={color} strokeWidth="2.400" strokeLinecap="round" />
          <G fill={color}>
            {[7.8, 12, 16.2].flatMap((x) => [13.8, 17.6].map((y) => <Circle key={`${x}-${y}`} cx={x} cy={y} r="1.300" />))}
          </G>
        </>
      )}
      {name === 'home' && (
        <>
          <Path d="M9.6 2.600c1.400-1 3.4-1 4.8 0l6 4.5c1 .7 1.500 1.800 1.400 3l-.7 8.3c-.2 2-1.8 3.600-3.900 3.600H6.800c-2.1 0-3.700-1.600-3.9-3.6l-.7-8.3c-.1-1.200.4-2.3 1.4-3l6-4.5Z" fill={color} />
          <Rect x="11" y="14.500" width="2" height="4.500" rx="1" fill={colors.primarySoft} />
        </>
      )}
      {name === 'document' && (
        <>
          <Path d="M3 7c0-3 2-5 5-5h6v3.5C14 8 15.500 9.500 18 9.500h3V17c0 3-2 5-5 5H8c-3 0-5-2-5-5V7Z" fill={soft} opacity={softOpacity} />
          <Path d="M15.500 2.300 20.700 7.700h-2.9c-1.500 0-2.300-.8-2.300-2.300V2.300Z" fill={color} />
          <Path d="M7.500 13h6M7.500 17h3.500" stroke={color} strokeWidth="2.200" strokeLinecap="round" />
        </>
      )}
      {name === 'people' && (
        <>
          <Circle cx="9" cy="6.500" r="4.500" fill={soft} opacity={softOpacity} />
          <Circle cx="17.500" cy="8" r="3.200" fill={soft} opacity={softOpacity} />
          <Path d="M1 17.500C1 14.600 4.600 12.800 9 12.800s8 1.8 8 4.700-3.600 4.700-8 4.700-8-1.8-8-4.700Z" fill={color} />
          <Path d="M17.500 13.300c3.2 0 5.700 1.400 5.700 3.6 0 2-2.1 3.4-4.8 3.5.6-.8.9-1.800.9-2.9 0-1.600-.7-3.100-1.8-4.200Z" fill={color} />
        </>
      )}
      {name === 'user' && (
        <>
          <Circle cx="12" cy="7" r="4.800" fill={color} />
          <Path d="M3.500 18c0-3.2 3.8-5 8.500-5s8.500 1.8 8.500 5c0 2.4-1.500 3.5-3.5 3.5H7c-2 0-3.500-1.100-3.500-3.5Z" fill={color} />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="11" fill={color} />
          <Path d="M11.500 6.500V12.500l4 2.500" stroke={colors.white} strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'dropdown' && <Path d="M5 5h14c2.300 0 3.400 2.100 2.1 3.900l-6.6 9c-1.200 1.700-3.800 1.700-5 0l-6.600-9C1.600 7.100 2.7 5 5 5Z" fill={color} />}
      {name === 'dots' && [5, 12, 19].map((x) => <Circle key={x} cx={x} cy="12" r="2.200" fill={color} />)}
      {name === 'plus' && <Path d="M12 3.500v17M3.500 12h17" {...stroke} strokeWidth="2.600" />}
      {name === 'check' && <Path d="m4.500 12.500 5 5 10-11" {...stroke} strokeWidth="2.800" />}
      {name === 'close' && <Path d="M6 6l12 12M18 6 6 18" {...stroke} />}
      {name === 'chevronLeft' && <Path d="m14.500 5.500-6.500 6.500 6.500 6.500" {...stroke} />}
      {name === 'chevronRight' && <Path d="m9.500 5.500 6.500 6.500-6.500 6.500" {...stroke} />}
      {name === 'trash' && <Path d="M4 6.500h16M9 6V4.500C9 3.700 9.700 3 10.500 3h3c.8 0 1.500.7 1.500 1.5V6M6 7l.8 11.5c.1 1.400 1.2 2.500 2.600 2.500h5.2c1.400 0 2.500-1.100 2.600-2.500L18 7M10 11v6M14 11v6" {...stroke} />}
      {name === 'edit' && <Path d="M4 20h4.500L19.3 9.200a2.200 2.200 0 0 0 0-3.1l-1.400-1.4a2.200 2.200 0 0 0-3.1 0L4 15.500V20Zm9.500-14 4.500 4.500" {...stroke} />}
      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="7" {...stroke} />
          <Path d="m16.500 16.500 4 4" {...stroke} />
        </>
      )}
      {name === 'mail' && (
        <>
          <Rect x="2" y="4" width="20" height="16" rx="5" fill={soft} opacity={softOpacity} />
          <Path d="m6.500 9 5.5 4 5.5-4" {...stroke} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" {...stroke} strokeWidth="2.200" />
          <Rect x="3.500" y="9.500" width="17" height="12.500" rx="4.500" fill={color} />
          <Circle cx="12" cy="15.700" r="1.800" fill={colors.white} />
        </>
      )}
      {(name === 'eye' || name === 'eyeOff') && (
        <>
          <Path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" {...stroke} />
          <Circle cx="12" cy="12" r="2.800" fill={color} />
          {name === 'eyeOff' && <Path d="M4 4l16 16" {...stroke} />}
        </>
      )}
      {name === 'logout' && <Path d="M14 4.500H7.500A3 3 0 0 0 4.500 7.500v9a3 3 0 0 0 3 3H14M10 12h11m-4-4 4 4-4 4" {...stroke} />}
      {name === 'refresh' && <Path d="M19.500 12a7.500 7.500 0 1 1-2.3-5.4M18 2.500v4.500h-4.500" {...stroke} />}
      {name === 'vibrate' && <Path d="M9 4h6a1.500 1.500 0 0 1 1.500 1.5v13A1.500 1.500 0 0 1 15 20H9a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 9 4ZM3.500 9v6M20.500 9v6" {...stroke} />}
    </Svg>
  );
}
