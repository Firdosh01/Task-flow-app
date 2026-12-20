import { useRouter } from 'expo-router';
import { type BottomTabBarProps, Tabs } from 'expo-router/js-tabs';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, type IconName } from '../../components/Icon';
import { Sheet, SheetOption } from '../../components/sheets';
import { PressableScale } from '../../components/ui';
import { colors, layout, MAX_CONTENT_WIDTH, s, shadows } from '../../theme';

const TABS: Record<string, { icon: IconName; label: string }> = {
  home: { icon: 'home', label: 'Home' },
  tasks: { icon: 'calendar', label: 'Schedule' },
  projects: { icon: 'document', label: 'Projects' },
  profile: { icon: 'people', label: 'Profile' },
};

/** Lavender bar with a notch cradling the floating "add" button. */
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width, MAX_CONTENT_WIDTH);
  const [adding, setAdding] = useState(false);
  const spin = useSharedValue(0);
  const plus = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 45}deg` }] }));

  const height = layout.tabBarHeight + insets.bottom;
  const c = width / 2;
  const r = s(22);
  const u = s(1);
  const notch = `M0,${r} Q0,0 ${r},0 H${c - 34 * u} C${c - 26 * u},0 ${c - 25 * u},${7 * u} ${c - 21 * u},${15 * u} C${c - 16 * u},${24 * u} ${c - 8 * u},${28 * u} ${c},${28 * u} C${c + 8 * u},${28 * u} ${c + 16 * u},${24 * u} ${c + 21 * u},${15 * u} C${c + 25 * u},${7 * u} ${c + 26 * u},0 ${c + 34 * u},0 H${width - r} Q${width},0 ${width},${r} V${height} H0 Z`;

  const toggle = (open: boolean) => {
    spin.value = withSpring(open ? 1 : 0, { duration: 400 });
    setAdding(open);
  };

  const create = (pathname: '/task/new' | '/project/new') => {
    toggle(false);
    router.push(pathname);
  };

  const tab = (index: number) => {
    const route = state.routes[index];
    const config = TABS[route.name];
    const focused = state.index === index;
    return (
      <PressableScale
        key={route.key}
        haptic
        accessibilityRole="tab"
        accessibilityLabel={config.label}
        accessibilityState={{ selected: focused }}
        style={styles.tab}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        }}>
        {focused && <View style={styles.activeGlow} />}
        <Icon
          name={config.icon}
          size={s(23)}
          color={focused || config.icon !== 'home' ? colors.primary : '#B5A1F0'}
          accent={config.icon === 'people' ? '#B5A1F0' : undefined}
        />
      </PressableScale>
    );
  };

  return (
    <View style={[styles.wrap, { height }]} pointerEvents="box-none">
      <View style={[styles.bar, { width, height }]}>
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Path d={notch} fill="#EEE9FF" />
        </Svg>
        <View style={styles.row}>
          {tab(0)}
          {tab(1)}
          <View style={{ width: s(84) }} />
          {tab(2)}
          {tab(3)}
        </View>
        <PressableScale haptic accessibilityLabel="Add new" scaleTo={0.92} onPress={() => toggle(true)} style={[styles.fab, { left: c - s(22) }]}>
          <Animated.View style={plus}>
            <Icon name="plus" size={s(22)} color={colors.white} />
          </Animated.View>
        </PressableScale>
      </View>
      <Sheet visible={adding} title="Create new" onClose={() => toggle(false)}>
        <SheetOption icon="check" label="New Task" onPress={() => create('/task/new')} />
        <SheetOption icon="briefcase" label="New Project" onPress={() => create('/project/new')} />
      </Sheet>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="tasks" />
      <Tabs.Screen name="projects" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {},
  row: { flexDirection: 'row', height: layout.tabBarHeight, paddingHorizontal: s(11) },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  activeGlow: { position: 'absolute', width: s(18), height: s(10), top: s(31), borderRadius: s(6), boxShadow: '0px 6px 10px rgba(95, 51, 225, 0.5)' },
  fab: {
    position: 'absolute', top: -s(22), width: s(44), height: s(44), borderRadius: s(22), backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', boxShadow: shadows.fab,
  },
});
