import { Pedometer } from 'expo-sensors';
import { LogoutIcon } from '../../../components/Icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
  RefreshControl, ScrollView, StyleSheet, Text, TextInput,
  TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircularProgress } from '../../../components/CircularProgress';
import { HomeSkeleton } from '../../../components/Skeleton';
import { ScreenBackground } from '../../../components/ScreenBackground';
import { Colors } from '../../../constants/colors';
import { fetchWithAuth } from '../../../constants/api';
import { useAuth } from '../../../context/AuthContext';
import { saveStepSession } from '../../../constants/stepHistory';

const STEP_LENGTH_KM = 0.000762;
const CALORIES_PER_STEP = 0.04;
const MINUTES_PER_1000_STEPS = 10;

let sessionAnimated = false;

function useCountUp(target: number, running: boolean, duration = 1400): number {
  const [value, setValue] = useState(0);
  const didRun = useRef(false);

  useEffect(() => {
    if (!running) { setValue(target); return; }
    if (didRun.current) { setValue(target); return; }
    didRun.current = true;

    const t0 = Date.now();
    const captured = target;
    const timer = setInterval(() => {
      const t = Math.min((Date.now() - t0) / duration, 1);
      const eased = 1 - (1 - t) ** 3;
      setValue(Math.round(captured * eased));
      if (t >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [running, target, duration]);

  return value;
}

interface GoalsData { weight_kg: string; daily_calories: string; daily_steps: string; activity_hours: string }

function calcFromSteps(steps: number) {
  return {
    steps,
    calories_burned: Math.round(steps * CALORIES_PER_STEP),
    distance_km: Math.round(steps * STEP_LENGTH_KM * 100) / 100,
    active_minutes: Math.round((steps / 1000) * MINUTES_PER_1000_STEPS),
  };
}

export default function Home() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [stepsData, setStepsData] = useState({ steps: 0, calories_burned: 0, distance_km: 0, active_minutes: 0 });
  const [goals, setGoals] = useState<GoalsData>({ weight_kg: '', daily_calories: '2000', daily_steps: '10000', activity_hours: '1' });
  const [goalSteps, setGoalSteps] = useState(10000);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pedometerAvailable, setPedometerAvailable] = useState(false);

  const baseStepsRef = useRef(0);
  const lastSavedRef = useRef(-1);
  const [animTrigger, setAnimTrigger] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const sessionBaseRef = useRef(0);

  useEffect(() => {
    if (!loading && !sessionAnimated) {
      sessionAnimated = true;
      setAnimTrigger(true);
    }
  }, [loading]);

  const displayCalories = useCountUp(stepsData.calories_burned, animTrigger);
  const displayMinutes  = useCountUp(stepsData.active_minutes,  animTrigger);
  const displayDistCents = useCountUp(Math.round(stepsData.distance_km * 100), animTrigger);
  const displayDistance = (displayDistCents / 100).toFixed(1);

  const loadGoals = useCallback(async () => {
    try {
      const goalsRes = await fetchWithAuth('/goals');
      const goalsJson = await goalsRes.json();
      if (goalsJson.daily_steps) setGoalSteps(goalsJson.daily_steps);
      setGoals({
        weight_kg: goalsJson.weight_kg ? String(goalsJson.weight_kg) : '',
        daily_calories: String(goalsJson.daily_calories || 2000),
        daily_steps: String(goalsJson.daily_steps || 10000),
        activity_hours: String(goalsJson.activity_hours || 1),
      });
      if (Platform.OS === 'android') {
        const stepsRes = await fetchWithAuth('/steps/today');
        const stepsJson = await stepsRes.json();
        const saved = stepsJson.steps || 0;
        baseStepsRef.current = saved;
        setStepsData(calcFromSteps(saved));
      }
    } catch {
      Alert.alert('Error', 'No se pudo cargar la información');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadGoals(); }, [loadGoals]);

  useEffect(() => {
    let mounted = true;
    let sub: ReturnType<typeof Pedometer.watchStepCount> | undefined;

    (async () => {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!mounted) return;
        setPedometerAvailable(available);
        if (!available) return;

        if (Platform.OS === 'ios') {
          const { granted } = await Pedometer.requestPermissionsAsync();
          if (!mounted || !granted) return;

          const now = new Date();
          const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const { steps: todaySteps } = await Pedometer.getStepCountAsync(midnight, now);
          if (!mounted) return;
          baseStepsRef.current = todaySteps;
          setStepsData(calcFromSteps(todaySteps));
          if (todaySteps > 0) {
            const d = calcFromSteps(todaySteps);
            fetchWithAuth('/steps/today', { method: 'PUT', body: JSON.stringify(d) }).catch(() => {});
            lastSavedRef.current = todaySteps;
          }
        }

        sub = Pedometer.watchStepCount(({ steps: delta }) => {
          if (!mounted) return;
          setStepsData(calcFromSteps(baseStepsRef.current + delta));
        });
      } catch {}
    })();

    return () => {
      mounted = false;
      sub?.remove();
    };
  }, []);

  useEffect(() => {
    if (!pedometerAvailable) return;
    if (Math.abs(stepsData.steps - lastSavedRef.current) < 10) return;
    lastSavedRef.current = stepsData.steps;

    fetchWithAuth('/steps/today', {
      method: 'PUT',
      body: JSON.stringify(stepsData),
    }).catch(() => {});
  }, [stepsData, pedometerAvailable]);

  const handleSaveGoals = async () => {
    setSaving(true);
    try {
      const res = await fetchWithAuth('/goals', {
        method: 'PUT',
        body: JSON.stringify({
          weight_kg: goals.weight_kg ? Number.parseFloat(goals.weight_kg) : null,
          daily_calories: Number.parseInt(goals.daily_calories, 10) || 2000,
          daily_steps: Number.parseInt(goals.daily_steps, 10) || 10000,
          activity_hours: Number.parseFloat(goals.activity_hours) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setGoalSteps(data.daily_steps);
      Alert.alert('Éxito', 'Metas actualizadas correctamente');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const sessionSteps = isRunning ? Math.max(0, stepsData.steps - sessionBaseRef.current) : 0;

  const handleStart = () => {
    sessionBaseRef.current = stepsData.steps;
    setIsRunning(true);
  };

  const handleStop = async () => {
    setIsRunning(false);
    if (sessionSteps <= 0) return;
    const now = new Date();
    await saveStepSession({
      id: Date.now(),
      date: now.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      time: now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      steps: sessionSteps,
      calories: Math.round(sessionSteps * CALORIES_PER_STEP),
      distance_km: Math.round(sessionSteps * STEP_LENGTH_KM * 100) / 100,
      active_minutes: Math.round((sessionSteps / 1000) * MINUTES_PER_1000_STEPS),
    });
    Alert.alert('Sesión guardada', `${sessionSteps.toLocaleString('es-MX')} pasos registrados`);
  };

  const handleReset = () => {
    Alert.alert('Reiniciar sesión', '¿Deseas descartar la sesión actual?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Reiniciar', style: 'destructive', onPress: () => { setIsRunning(false); sessionBaseRef.current = 0; } },
    ]);
  };

  if (loading) {
    return (
      <ScreenBackground source="app">
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <View style={styles.iconBtn}><LogoutIcon size={22} color="rgba(255,255,255,0.35)" /></View>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Metas diarias</Text>
            </View>
            <View style={styles.iconBtn} />
          </View>
          <HomeSkeleton />
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadGoals(); }} tintColor={Colors.white} />}
          >
            <View style={styles.header}>
              <TouchableOpacity onPress={logout} style={styles.iconBtn}><LogoutIcon size={22} /></TouchableOpacity>
              <View style={styles.headerCenter}>
                <Text style={styles.headerTitle}>Metas diarias</Text>
                <View style={styles.sensorRow}>
                  <View style={[styles.sensorDot, { backgroundColor: pedometerAvailable ? '#4ade80' : '#f87171' }]} />
                  <Text style={styles.headerSub}>
                    {pedometerAvailable ? 'Sensor activo' : 'Sensor inactivo'}
                  </Text>
                </View>
              </View>
              <View style={styles.iconBtn} />
            </View>

            <View style={styles.progressSection}>
              <CircularProgress current={stepsData.steps} goal={goalSteps} size={180} shouldAnimate={animTrigger} />
            </View>

            <View style={styles.statsRow}>
              {[
                { value: String(displayCalories), label: 'Calorías' },
                { value: String(displayMinutes), label: 'Min activos' },
                { value: displayDistance, label: 'Distancia (km)' },
              ].map((s, i, arr) => (
                <React.Fragment key={s.label}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{s.value}</Text>
                    <Text style={styles.statLabel}>{s.label}</Text>
                  </View>
                  {i < arr.length - 1 && <View style={styles.statDivider} />}
                </React.Fragment>
              ))}
            </View>

            <View style={styles.sessionCard}>
              <Text style={styles.sessionTitle}>Sesión actual</Text>
              {isRunning ? (
                <View style={styles.sessionStats}>
                  <Text style={styles.sessionSteps}>{sessionSteps.toLocaleString('es-MX')}</Text>
                  <Text style={styles.sessionStepsLabel}>pasos en esta sesión</Text>
                  <Text style={styles.sessionMeta}>
                    {Math.round(sessionSteps * CALORIES_PER_STEP)} kcal · {(sessionSteps * STEP_LENGTH_KM).toFixed(2)} km
                  </Text>
                </View>
              ) : (
                <Text style={styles.sessionIdle}>Presiona Iniciar para comenzar</Text>
              )}
              <View style={styles.sessionBtns}>
                <TouchableOpacity
                  style={[styles.sessionBtn, isRunning ? styles.sessionBtnStop : styles.sessionBtnStart]}
                  onPress={isRunning ? handleStop : handleStart}
                  activeOpacity={0.8}
                >
                  <Text style={styles.sessionBtnText}>{isRunning ? 'Parar' : 'Iniciar'}</Text>
                </TouchableOpacity>
                {isRunning && (
                  <TouchableOpacity style={[styles.sessionBtn, styles.sessionBtnReset]} onPress={handleReset} activeOpacity={0.8}>
                    <Text style={styles.sessionBtnText}>Reiniciar</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.goalsCard}>
              <Text style={styles.goalsTitle}>Registro de metas</Text>
              {[
                { ph: 'Peso objetivo (kg)', val: goals.weight_kg, key: 'weight_kg' as const, kb: 'decimal-pad' as const },
                { ph: 'Calorías diarias', val: goals.daily_calories, key: 'daily_calories' as const, kb: 'numeric' as const },
                { ph: 'Pasos diarios', val: goals.daily_steps, key: 'daily_steps' as const, kb: 'numeric' as const },
                { ph: 'Horas de actividad', val: goals.activity_hours, key: 'activity_hours' as const, kb: 'decimal-pad' as const },
              ].map((f) => (
                <TextInput
                  key={f.key}
                  style={styles.input}
                  placeholder={f.ph}
                  placeholderTextColor="#999"
                  value={f.val}
                  onChangeText={(v) => setGoals({ ...goals, [f.key]: v })}
                  keyboardType={f.kb}
                />
              ))}
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.buttonDisabled]}
                onPress={handleSaveGoals}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.saveText}>Guardar cambios</Text>}
              </TouchableOpacity>
            </View>

            <View style={styles.bottomRow}>
              <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push('/(app)/(tabs)/recommendations')} activeOpacity={0.8}>
                <Text style={styles.outlineBtnText}>Recomendaciones</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.userRow}>
              <Text style={styles.userText}>Hola, {user?.full_name?.split(' ')[0]}</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  kav: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: Platform.OS === 'ios' ? 17 : 18, fontWeight: '700', color: Colors.white },
  sensorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  sensorDot: { width: 7, height: 7, borderRadius: 4 },
  headerSub: { fontSize: 11, color: Colors.textMuted },
  progressSection: { alignItems: 'center', paddingVertical: 20 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16, paddingVertical: 16, marginBottom: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: Platform.OS === 'ios' ? 18 : 20, fontWeight: '700', color: Colors.white },
  statLabel: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginVertical: 4 },
  goalsCard: {
    backgroundColor: Colors.cardBgSolid, marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 16, gap: 12,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }),
  },
  goalsTitle: { fontSize: 16, fontWeight: '700', color: Colors.textDark, marginBottom: 4 },
  input: { borderBottomWidth: 1, borderBottomColor: '#DDD', paddingVertical: Platform.OS === 'ios' ? 10 : 8, fontSize: 14, color: Colors.textDark },
  saveButton: {
    backgroundColor: Colors.primaryDark, borderRadius: Platform.OS === 'ios' ? 14 : 12, paddingVertical: 14, alignItems: 'center', marginTop: 4,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 }, android: { elevation: 3 } }),
  },
  buttonDisabled: { opacity: 0.6 },
  saveText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  bottomRow: { marginHorizontal: 20, marginBottom: 12 },
  outlineBtn: {
    borderWidth: 1.5, borderColor: Colors.white, borderRadius: Platform.OS === 'ios' ? 12 : 10,
    paddingVertical: 11, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)',
  },
  outlineBtnText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
  userRow: { alignItems: 'center', paddingBottom: 24 },
  userText: { color: Colors.textMuted, fontSize: 13 },
  sessionCard: {
    backgroundColor: Colors.cardBgSolid, marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 16, gap: 12,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }),
  },
  sessionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textDark },
  sessionStats: { alignItems: 'center', gap: 4 },
  sessionSteps: { fontSize: 32, fontWeight: '800', color: Colors.primaryDark },
  sessionStepsLabel: { fontSize: 13, color: Colors.textGray },
  sessionMeta: { fontSize: 12, color: Colors.textGray, marginTop: 2 },
  sessionIdle: { fontSize: 13, color: Colors.textGray, textAlign: 'center' },
  sessionBtns: { flexDirection: 'row', gap: 10 },
  sessionBtn: { flex: 1, borderRadius: Platform.OS === 'ios' ? 12 : 10, paddingVertical: 12, alignItems: 'center' },
  sessionBtnStart: { backgroundColor: '#22c55e' },
  sessionBtnStop: { backgroundColor: '#ef4444' },
  sessionBtnReset: { backgroundColor: '#f59e0b' },
  sessionBtnText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
});
