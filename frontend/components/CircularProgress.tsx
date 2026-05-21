import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../constants/colors';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  readonly current: number;
  readonly goal: number;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly shouldAnimate?: boolean;
}

export function CircularProgress({ current, goal, size = 160, strokeWidth = 12, shouldAnimate = false }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const targetProgress = Math.min(current / Math.max(goal, 1), 1);

  const animProgress = useRef(new Animated.Value(0)).current;
  const [displayCount, setDisplayCount] = useState(0);
  const didAnimate = useRef(false);
  const isAnimating = useRef(false);

  useEffect(() => {
    if (shouldAnimate && !didAnimate.current) {
      didAnimate.current = true;
      isAnimating.current = true;

      // Arc animation: 0 → targetProgress
      Animated.timing(animProgress, {
        toValue: targetProgress,
        duration: 1400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start(() => { isAnimating.current = false; });

      // Counter: 0 → current
      const dur = 1400;
      const t0 = Date.now();
      const captured = current;
      const timer = setInterval(() => {
        const t = Math.min((Date.now() - t0) / dur, 1);
        const eased = 1 - (1 - t) ** 3;
        setDisplayCount(Math.round(captured * eased));
        if (t >= 1) clearInterval(timer);
      }, 16);
      return () => clearInterval(timer);
    } else if (!isAnimating.current) {
      // Live updates after animation (pedometer real-time)
      animProgress.setValue(targetProgress);
      setDisplayCount(current);
    }
  }, [current, shouldAnimate, targetProgress]);

  const strokeDashoffset = animProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={center} cy={center} r={radius}
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <AnimatedCircle
          cx={center} cy={center} r={radius}
          stroke={Colors.white}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeDashoffset as any}
          strokeLinecap="round"
          rotation="-90"
          origin={`${center}, ${center}`}
        />
      </Svg>
      <View style={styles.label}>
        <Text style={styles.current}>{displayCount.toLocaleString('es-MX')}</Text>
        <Text style={styles.goal}>/ {goal.toLocaleString('es-MX')}</Text>
        <Text style={styles.unit}>pasos hoy</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  svg: {},
  label: { position: 'absolute', alignItems: 'center' },
  current: { fontSize: 28, fontWeight: '700', color: Colors.white },
  goal: { fontSize: 13, color: Colors.textMuted },
  unit: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
});
