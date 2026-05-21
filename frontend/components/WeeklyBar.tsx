import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';

interface Props {
  day: string;
  steps: number;
  maxSteps: number;
  isToday?: boolean;
}

export function WeeklyBar({ day, steps, maxSteps, isToday }: Props) {
  const barHeight = maxSteps > 0 ? Math.max((steps / maxSteps) * 80, steps > 0 ? 6 : 2) : 2;

  return (
    <View style={styles.container}>
      <View style={styles.barWrapper}>
        <View
          style={[
            styles.bar,
            { height: barHeight },
            isToday && styles.barToday,
          ]}
        />
      </View>
      <Text style={[styles.label, isToday && styles.labelToday]}>{day}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 80,
    justifyContent: 'flex-end',
    marginBottom: 4,
  },
  bar: {
    width: 24,
    borderRadius: 4,
    backgroundColor: Colors.barInactive,
  },
  barToday: {
    backgroundColor: Colors.primaryDark,
  },
  label: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  labelToday: {
    color: Colors.white,
    fontWeight: '700',
  },
});
