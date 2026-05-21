import { useNavigation, useRouter } from 'expo-router';
import { LogoutIcon } from '../../../components/Icons';
import { WeeklySkeleton } from '../../../components/Skeleton';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform, RefreshControl, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WeeklyBar } from '../../../components/WeeklyBar';
import { ScreenBackground } from '../../../components/ScreenBackground';
import { Colors } from '../../../constants/colors';
import { fetchWithAuth } from '../../../constants/api';
import { useAuth } from '../../../context/AuthContext';

interface DayData { date: string; steps: number; calories_burned: number; distance_km: number; active_minutes: number; day_name: string }
interface Summary { total_steps: number; avg_steps: number; total_calories: number; total_distance_km: number; active_days: number }

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function WeeklySummary() {
  const router = useRouter();
  const { logout } = useAuth();

  const navigation = useNavigation();
  const [days, setDays] = useState<DayData[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetchWithAuth('/steps/weekly');
      const data = await res.json();
      setDays(data.days || []);
      setSummary(data.summary || null);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      loadData();
      interval = setInterval(loadData, 5000);
    };
    const stopPolling = () => {
      if (interval) { clearInterval(interval); interval = null; }
    };

    startPolling();
    const unsubFocus = navigation.addListener('focus' as any, startPolling);
    const unsubBlur  = navigation.addListener('blur'  as any, stopPolling);

    return () => { unsubFocus(); unsubBlur(); stopPolling(); };
  }, [navigation, loadData]);

  const getBarData = () => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const adjustedIdx = (d.getDay() + 6) % 7;
      const found = days.find((day) => day.date?.startsWith(dateStr));
      return { label: DAY_LABELS[adjustedIdx], steps: found?.steps || 0, isToday: i === 6 };
    });
  };

  const barData = getBarData();
  const maxSteps = Math.max(...barData.map((b) => b.steps), 1);

  if (loading) {
    return (
      <ScreenBackground source="app">
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Resumen semanal</Text>
              <Text style={styles.subtitle}>Tu actividad de los últimos 7 días</Text>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <WeeklySkeleton />
          </ScrollView>
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={Colors.white} />}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Resumen semanal</Text>
              <Text style={styles.subtitle}>Tu actividad de los últimos 7 días</Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.barsRow}>
              {barData.map((bar, i) => (
                <WeeklyBar key={`${bar.label}-${i}`} day={bar.label} steps={bar.steps} maxSteps={maxSteps} isToday={bar.isToday} />
              ))}
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryHighlight}>
              <Text style={styles.totalLabel}>Total semanal</Text>
              <Text style={styles.totalValue}>{(summary?.total_steps || 0).toLocaleString('es-MX')} pasos</Text>
            </View>
            <View style={styles.statsGrid}>
              {[
                { label: 'Promedio diario', value: `${(summary?.avg_steps || 0).toLocaleString('es-MX')} pasos` },
                { label: 'Calorías quemadas', value: `${(summary?.total_calories || 0).toLocaleString('es-MX')} kcal` },
                { label: 'Distancia', value: `${summary?.total_distance_km || 0} km` },
                { label: 'Días activos', value: `${summary?.active_days || 0} / 7` },
              ].map((s, i, arr) => (
                <View key={s.label}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>{s.label}</Text>
                    <Text style={styles.statValue}>{s.value}</Text>
                  </View>
                  {i < arr.length - 1 && <View style={styles.statDivider} />}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.bottomRow}>
            <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push('/(app)/(tabs)/recommendations')} activeOpacity={0.8}>
              <Text style={styles.outlineBtnText}>Recomendaciones</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={logout} activeOpacity={0.8}>
              <View style={styles.outlineBtnInner}>
                <LogoutIcon size={14} />
                <Text style={styles.outlineBtnText}>Salir</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  headerLeft: { flex: 1 },
  title: { fontSize: Platform.OS === 'ios' ? 20 : 22, fontWeight: '800', color: Colors.white },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  chartCard: { backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', height: 110 },
  summaryCard: {
    backgroundColor: Colors.cardBgSolid, marginHorizontal: 20, borderRadius: 20, overflow: 'hidden', marginBottom: 16,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }),
  },
  summaryHighlight: { backgroundColor: Colors.primaryDark, paddingHorizontal: 20, paddingVertical: 16 },
  totalLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  totalValue: { fontSize: Platform.OS === 'ios' ? 22 : 24, fontWeight: '800', color: Colors.white, marginTop: 4 },
  statsGrid: { paddingHorizontal: 20, paddingVertical: 8 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  statLabel: { fontSize: 14, color: Colors.textGray },
  statValue: { fontSize: 14, fontWeight: '700', color: Colors.textDark },
  statDivider: { height: 1, backgroundColor: '#F0F0F0' },
  bottomRow: { flexDirection: 'row', marginHorizontal: 20, gap: 12, marginBottom: 28 },
  outlineBtn: { flex: 1, borderWidth: 1.5, borderColor: Colors.white, borderRadius: Platform.OS === 'ios' ? 12 : 10, paddingVertical: 11, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  outlineBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  outlineBtnText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
});
