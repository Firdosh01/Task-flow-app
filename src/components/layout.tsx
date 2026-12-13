import { type Href, useRouter } from 'expo-router';
import { type ReactNode, useId, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { colors, layout, MAX_CONTENT_WIDTH, s } from '../theme';
import { Icon } from './Icon';
import { AppText, Button, PressableScale } from './ui';

type Blob = [x: number, y: number, radius: number, color: string, opacity: number];

// Positions are in 375 x 812 design space.
const DEFAULT_BLOBS: Blob[] = [
  [10, 20, 150, '#46F080', 0.09],
  [130, 250, 170, '#9260F4', 0.08],
  [385, 410, 160, '#EDF02A', 0.15],
  [-10, 580, 150, '#2DA8FF', 0.1],
  [290, 730, 150, '#FFB347', 0.07],
];

export const INTRO_BLOBS: Blob[] = [
  [295, 20, 130, '#EDF02A', 0.14],
  [5, 150, 135, '#46F080', 0.17],
  [385, 245, 150, '#4D6BFF', 0.14],
  [100, 445, 150, '#2DA8FF', 0.11],
  [270, 790, 120, '#FFA24D', 0.09],
];

/** Full screen surface with the soft colour washes used on every frame. */
export function Screen({ children, blobs = DEFAULT_BLOBS }: { children: ReactNode; blobs?: Blob[] }) {
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_CONTENT_WIDTH);
  const sx = width / 375;
  // Measured rather than taken from the window, which can exclude Android's navigation bar.
  const [height, setHeight] = useState(window.height);
  const sy = height / 812;
  // Stacked screens stay mounted, so gradient ids must be unique per instance.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <View style={screenStyles.root}>
      <View style={[screenStyles.content, { width }]} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        <Svg style={StyleSheet.absoluteFill} width={width} height={height} pointerEvents="none">
          <Defs>
            {blobs.map(([, , , color, opacity], i) => (
              <RadialGradient key={i} id={`${id}-${i}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={color} stopOpacity={opacity} />
                <Stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.55} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {blobs.map(([x, y, r], i) => (
            <Ellipse key={i} cx={x * sx} cy={y * sy} rx={r * sx} ry={r * sx} fill={`url(#${id}-${i})`} />
          ))}
        </Svg>
        {children}
      </View>
    </View>
  );
}

type HeaderProps = {
  title: string;
  /** Where the arrow leads when there is no history, e.g. on a tab. */
  backTo?: Href;
  showBack?: boolean;
  right?: React.ReactNode;
  onTitlePress?: () => void;
};

const screenStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, alignItems: 'center' },
  content: { flex: 1 },
});

export function Header({ title, backTo, showBack = true, right, onTitlePress }: HeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const goBack = () => {
    if (backTo) router.navigate(backTo);
    else if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  return (
    <View style={[headerStyles.header, { paddingTop: Math.max(insets.top + s(4), s(18)) }]}>
      {showBack ? (
        <PressableScale
          accessibilityLabel="Go back"
          style={headerStyles.side}
          hitSlop={10}
          onPress={goBack}>
          <Icon name="back" size={s(20)} />
        </PressableScale>
      ) : (
        <View style={headerStyles.side} />
      )}
      <AppText size={19} weight="semibold" line={26} align="center" numberOfLines={1} style={headerStyles.title} onPress={onTitlePress}>
        {title}
      </AppText>
      {right ?? <View style={headerStyles.side} />}
    </View>
  );
}

type FormLayoutProps = { title: string; submitLabel: string; onSubmit: () => void; children: ReactNode; overlay?: ReactNode; submitting?: boolean };

const headerStyles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: s(16), paddingBottom: s(10) },
  side: { width: s(36), height: s(44), alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
});

/** Header, scrolling fields and a primary action pinned to the bottom when there is room. */
export function FormLayout({ title, submitLabel, onSubmit, children, overlay, submitting }: FormLayoutProps) {
  const insets = useSafeAreaInsets();
  return (
    <Screen>
      <KeyboardAvoidingView style={formLayoutStyles.fill} behavior="padding">
        <Header title={title} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[formLayoutStyles.formLayoutContent, { paddingBottom: insets.bottom + s(30) }]}>
          <View style={formLayoutStyles.fields}>{children}</View>
          <Button label={submitLabel} onPress={onSubmit} loading={submitting} style={formLayoutStyles.submit} />
        </ScrollView>
      </KeyboardAvoidingView>
      {overlay}
    </Screen>
  );
}

const formLayoutStyles = StyleSheet.create({
  fill: { flex: 1 },
  formLayoutContent: { flexGrow: 1, paddingHorizontal: layout.gutter, paddingTop: s(8) },
  fields: { gap: s(24) },
  submit: { marginTop: 'auto', top: 0 },
});
