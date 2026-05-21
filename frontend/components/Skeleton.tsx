import React from 'react';
import { Animated, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';

// Single shared animation drives all skeleton boxes in sync
const shimmer = new Animated.Value(0.3);
Animated.loop(
  Animated.sequence([
    Animated.timing(shimmer, { toValue: 0.7, duration: 850, useNativeDriver: true }),
    Animated.timing(shimmer, { toValue: 0.3, duration: 850, useNativeDriver: true }),
  ])
).start();

interface BoxProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = 8,
  color = 'rgba(255,255,255,0.55)',
  style,
}: BoxProps) {
  return (
    <Animated.View
      style={[{ width: width as any, height, borderRadius, backgroundColor: color, opacity: shimmer }, style]}
    />
  );
}

// ─── Home skeleton ───────────────────────────────────────────────────────────
export function HomeSkeleton() {
  return (
    <View style={{ flex: 1 }}>
      {/* Circular progress placeholder */}
      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <SkeletonBox width={180} height={180} borderRadius={90} />
      </View>

      {/* Stats row */}
      <View style={sk.statsRow}>
        {[0, 1, 2].map((i, _, arr) => (
          <React.Fragment key={i}>
            <View style={{ flex: 1, alignItems: 'center', gap: 8 }}>
              <SkeletonBox width={50} height={22} borderRadius={6} />
              <SkeletonBox width={64} height={11} borderRadius={4} />
            </View>
            {i < arr.length - 1 && <View style={sk.divider} />}
          </React.Fragment>
        ))}
      </View>

      {/* Goals card */}
      <View style={sk.card}>
        <SkeletonBox width={160} height={18} borderRadius={6} color="rgba(0,0,0,0.1)" />
        {[0, 1, 2, 3].map(i => (
          <View key={i} style={{ gap: 10 }}>
            <SkeletonBox width="55%" height={13} borderRadius={4} color="rgba(0,0,0,0.08)" />
            <SkeletonBox height={1} borderRadius={0} color="rgba(0,0,0,0.08)" />
          </View>
        ))}
        <SkeletonBox height={48} borderRadius={Platform.OS === 'ios' ? 14 : 12} color="rgba(0,0,0,0.12)" />
      </View>

      {/* Bottom buttons */}
      <View style={{ flexDirection: 'row', marginHorizontal: 20, gap: 12 }}>
        <SkeletonBox height={42} borderRadius={Platform.OS === 'ios' ? 12 : 10} style={{ flex: 1 }} />
        <SkeletonBox height={42} borderRadius={Platform.OS === 'ios' ? 12 : 10} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

// ─── Weekly summary skeleton ──────────────────────────────────────────────────
export function WeeklySkeleton() {
  const barHeights = [55, 30, 80, 45, 100, 38, 68];
  return (
    <View>
      {/* Chart card */}
      <View style={sk.chartCard}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 6 }}>
          {barHeights.map((h, i) => (
            <SkeletonBox key={i} width={undefined as any} height={h} borderRadius={5} style={{ flex: 1 }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10, gap: 6 }}>
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <SkeletonBox key={i} width={undefined as any} height={10} borderRadius={3} style={{ flex: 1 }} />
          ))}
        </View>
      </View>

      {/* Summary card */}
      <View style={sk.summaryCard}>
        {/* Highlight band */}
        <View style={{ backgroundColor: 'rgba(26,58,107,0.6)', paddingHorizontal: 20, paddingVertical: 18, gap: 10 }}>
          <SkeletonBox width={100} height={12} borderRadius={4} color="rgba(255,255,255,0.4)" />
          <SkeletonBox width={190} height={28} borderRadius={6} color="rgba(255,255,255,0.4)" />
        </View>
        {/* Stat rows */}
        <View style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
          {[0, 1, 2, 3].map(i => (
            <View key={i}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 }}>
                <SkeletonBox width={130} height={14} borderRadius={4} color="rgba(0,0,0,0.1)" />
                <SkeletonBox width={80} height={14} borderRadius={4} color="rgba(0,0,0,0.1)" />
              </View>
              {i < 3 && <SkeletonBox height={1} borderRadius={0} color="rgba(0,0,0,0.06)" />}
            </View>
          ))}
        </View>
      </View>

      {/* Bottom buttons */}
      <View style={{ flexDirection: 'row', marginHorizontal: 20, gap: 12, marginBottom: 28 }}>
        <SkeletonBox height={42} borderRadius={Platform.OS === 'ios' ? 12 : 10} style={{ flex: 1 }} />
        <SkeletonBox height={42} borderRadius={Platform.OS === 'ios' ? 12 : 10} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

// ─── Recommendations skeleton ─────────────────────────────────────────────────
export function RecommendationsSkeleton() {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
      <View style={sk.recCard}>
        {[0, 1, 2, 3, 4, 5].map(i => (
          <View key={i}>
            <View style={{ flexDirection: 'row', paddingVertical: 14, alignItems: 'flex-start', gap: 12 }}>
              <SkeletonBox width={28} height={28} borderRadius={14} color="rgba(0,0,0,0.1)" />
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonBox width="55%" height={14} borderRadius={4} color="rgba(0,0,0,0.1)" />
                <SkeletonBox height={12} borderRadius={4} color="rgba(0,0,0,0.07)" />
                <SkeletonBox width="80%" height={12} borderRadius={4} color="rgba(0,0,0,0.07)" />
              </View>
            </View>
            {i < 5 && <SkeletonBox height={1} borderRadius={0} color="rgba(0,0,0,0.06)" style={{ marginLeft: 40 }} />}
          </View>
        ))}
      </View>
    </View>
  );
}

const sk = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 16,
  },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginVertical: 4 },
  card: {
    backgroundColor: Colors.cardBgSolid,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    gap: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  chartCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  summaryCard: {
    backgroundColor: Colors.cardBgSolid,
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  recCard: {
    backgroundColor: Colors.cardBgSolid,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
});
