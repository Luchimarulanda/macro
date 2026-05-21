import { useRouter } from 'expo-router';
import { LogoutIcon } from '../../components/Icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../../components/ScreenBackground';
import { Colors } from '../../constants/colors';
import { fetchWithAuth } from '../../constants/api';
import { useAuth } from '../../context/AuthContext';

export default function Goals() {
  const router = useRouter();
  const { logout } = useAuth();

  const [weightKg, setWeightKg] = useState('');
  const [dailyCalories, setDailyCalories] = useState('2000');
  const [dailySteps, setDailySteps] = useState('10000');
  const [activityHours, setActivityHours] = useState('1');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadGoals = async () => {
      try {
        const res = await fetchWithAuth('/goals');
        const data = await res.json();
        if (data.weight_kg) setWeightKg(String(data.weight_kg));
        if (data.daily_calories) setDailyCalories(String(data.daily_calories));
        if (data.daily_steps) setDailySteps(String(data.daily_steps));
        if (data.activity_hours) setActivityHours(String(data.activity_hours));
      } catch {}
    };
    loadGoals();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetchWithAuth('/goals', {
        method: 'PUT',
        body: JSON.stringify({
          weight_kg: weightKg ? Number.parseFloat(weightKg) : null,
          daily_calories: Number.parseInt(dailyCalories, 10) || 2000,
          daily_steps: Number.parseInt(dailySteps, 10) || 10000,
          activity_hours: Number.parseFloat(activityHours) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      router.replace('/(app)/success');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <View style={styles.headerCard}>
                <Text style={styles.headerTitle}>Registro de metas</Text>
              </View>
              <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                <LogoutIcon size={22} />
              </TouchableOpacity>
            </View>

            <View style={styles.formCard}>
              {[
                { label: 'Peso (kg)', value: weightKg, setter: setWeightKg, kb: 'decimal-pad' as const, ph: '70.5' },
                { label: 'Calorías diarias', value: dailyCalories, setter: setDailyCalories, kb: 'numeric' as const, ph: '2000' },
                { label: 'Pasos diarios', value: dailySteps, setter: setDailySteps, kb: 'numeric' as const, ph: '10000' },
                { label: 'Horas de actividad', value: activityHours, setter: setActivityHours, kb: 'decimal-pad' as const, ph: '1.0' },
              ].map((field, i, arr) => (
                <View key={field.label}>
                  <View style={styles.fieldRow}>
                    <Text style={styles.fieldLabel}>{field.label}</Text>
                    <TextInput
                      style={styles.input}
                      placeholder={field.ph}
                      placeholderTextColor="#BBB"
                      value={field.value}
                      onChangeText={field.setter}
                      keyboardType={field.kb}
                    />
                  </View>
                  {i < arr.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.saveButton, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color={Colors.primaryDark} /> : <Text style={styles.saveText}>Actualizar</Text>}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  kav: { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'stretch', marginBottom: 24, gap: 12 },
  headerCard: {
    flex: 1, backgroundColor: Colors.primaryDark, borderRadius: 16,
    paddingVertical: 20, paddingHorizontal: 20, justifyContent: 'center',
  },
  headerTitle: { fontSize: Platform.OS === 'ios' ? 18 : 20, fontWeight: '800', color: Colors.white },
  logoutBtn: {
    width: 48, height: 48, backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', alignSelf: 'center',
  },
  logoutIcon: { fontSize: 20 },
  formCard: {
    backgroundColor: Colors.cardBgSolid, borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 8, marginBottom: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  fieldRow: { paddingVertical: 16 },
  fieldLabel: { fontSize: 12, color: Colors.textGray, marginBottom: 6, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { fontSize: 16, color: Colors.textDark, borderBottomWidth: 1, borderBottomColor: '#E0E0E0', paddingBottom: 6 },
  divider: { height: 1, backgroundColor: '#F0F0F0' },
  saveButton: {
    backgroundColor: Colors.buttonLight, borderRadius: Platform.OS === 'ios' ? 14 : 12,
    paddingVertical: 15, alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6 },
      android: { elevation: 3 },
    }),
  },
  buttonDisabled: { opacity: 0.6 },
  saveText: { color: Colors.primaryDark, fontSize: 16, fontWeight: '700' },
});
