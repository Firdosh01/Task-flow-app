import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { INTRO_BLOBS, Screen } from '../components/layout';
import { AppText, Button } from '../components/ui';
import { colors, MAX_CONTENT_WIDTH, s } from '../theme';

type Piece = { source: ImageSourcePropType; x: number; y: number; w: number; h: number; drift: number };

// Coordinates come straight from the 375 x 812 frame.
const PIECES: Piece[] = [
  { source: require('../../assets/images/character.png'), x: 127.5, y: 142.5, w: 182.5, h: 191.5, drift: 0 },
  { source: require('../../assets/images/stopwatch.png'), x: 101, y: 65.5, w: 46.5, h: 56.5, drift: 7 },
  { source: require('../../assets/images/calendar.png'), x: 274, y: 133.5, w: 36, h: 32.5, drift: 6 },
  { source: require('../../assets/images/chart.png'), x: 81, y: 176.5, w: 32, h: 33, drift: 8 },
  { source: require('../../assets/images/plant.png'), x: 63.5, y: 275, w: 51.5, h: 60.5, drift: 3 },
];

const DOTS = [
  [256, 77, 8, '#8FDCFF'], [204, 94, 4, '#BE9FFF'], [283, 364, 4, '#7FFCAA'],
  [254, 387, 8, '#EAED2A'], [142, 395, 8, '#FFD7E4'], [178, 407, 4, '#A7E8FF'],
] as const;

const STAGE_HEIGHT = 420;
const COPY_HEIGHT = 299;

export default function GetStarted() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_CONTENT_WIDTH);
  // Shrink the artwork on short screens so the copy and button always fit.
  const room = window.height - s(COPY_HEIGHT) - insets.bottom;
  const scale = Math.min(width / 375, room / STAGE_HEIGHT);

  return (
    <Screen blobs={INTRO_BLOBS}>
      <View style={styles.art}>
        <View style={{ width: 375 * scale, height: STAGE_HEIGHT * scale, marginTop: Math.max(0, Math.min(insets.top, room - STAGE_HEIGHT * scale)) / 2 }}>
          {PIECES.map((piece, i) => <Floating key={i} piece={piece} scale={scale} index={i} />)}
          {DOTS.map(([x, y, size, color], i) => (
            <Animated.View
              key={color}
              entering={FadeIn.delay(300 + i * 90)}
              style={{
                position: 'absolute', backgroundColor: color, borderRadius: size,
                left: (x - size / 2) * scale, top: (y - size / 2) * scale, width: size * scale, height: size * scale,
              }}
            />
          ))}
        </View>
      </View>

      <View style={[styles.copy, { paddingBottom: insets.bottom + s(insets.bottom ? 40 : 73) }]}>
        <Animated.View entering={FadeInDown.delay(150).duration(450)}>
          <AppText size={24} weight="semibold" line={30} align="center">{'Task Management &\nTo-Do List'}</AppText>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(250).duration(450)}>
          <AppText size={14} line={18} align="center" color={colors.muted} style={styles.subtitle}>
            {'This productive tool is designed to help\nyou better manage your task\nproject-wise conveniently!'}
          </AppText>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(350).duration(450)} style={styles.cta}>
          <Button label="Let’s Start" trailingArrow onPress={() => router.push('/sign-in')} />
        </Animated.View>
      </View>
    </Screen>
  );
}

function Floating({ piece, scale, index }: { piece: Piece; scale: number; index: number }) {
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!piece.drift) return;
    const half = { duration: 1700 + index * 220, easing: Easing.inOut(Easing.sin) };
    offset.value = withDelay(index * 160, withRepeat(withSequence(withTiming(-piece.drift, half), withTiming(0, half)), -1));
  }, [offset, piece.drift, index]);

  const float = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));

  return (
    <Animated.View
      entering={FadeIn.delay(index * 110).duration(500)}
      style={{ position: 'absolute', left: piece.x * scale, top: piece.y * scale }}>
      <Animated.View style={float}>
        <Image source={piece.source} style={{ width: piece.w * scale, height: piece.h * scale }} fadeDuration={0} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'flex-start' },
  copy: { paddingHorizontal: s(22) },
  subtitle: { marginTop: s(20) },
  cta: { marginTop: s(41) },
});
