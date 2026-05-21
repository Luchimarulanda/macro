import { useNavigation } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, Platform, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../../../components/ScreenBackground';
import { Colors } from '../../../constants/colors';
import { StepSession, clearStepHistory, deleteStepSession, loadStepHistory } from '../../../constants/stepHistory';

export default function History() {
  const navigation = useNavigation();
  const [sessions, setSessions] = useState<StepSession[]>([]);

  const load = useCallback(async () => {
    setSessions(await loadStepHistory());
  }, []);

  useEffect(() => {
    load();
    const unsub = navigation.addListener('focus' as any, load);
    return unsub;
  }, [navigation, load]);

  const handleDelete = (id: number) => {
    Alert.alert('Eliminar sesión', '¿Deseas eliminar esta sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          await deleteStepSession(id);
          load();
        },
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('Limpiar historial', '¿Deseas eliminar todas las sesiones guardadas?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpiar todo', style: 'destructive',
        onPress: async () => {
          await clearStepHistory();
          load();
        },
      },
    ]);
  };

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Historial</Text>
            <Text style={styles.subtitle}>Sesiones de caminata guardadas</Text>
          </View>
          {sessions.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={handleClearAll} activeOpacity={0.8}>
              <Text style={styles.clearBtnText}>Limpiar todo</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {sessions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🦶</Text>
              <Text style={styles.emptyText}>Sin sesiones guardadas</Text>
              <Text style={styles.emptySubtext}>Presiona Iniciar en la pantalla principal y luego Parar para guardar una sesión</Text>
            </View>
          ) : (
            <View style={styles.card}>
              {sessions.map((s, i) => (
                <View key={s.id}>
                  <View style={styles.row}>
                    <View style={styles.rowLeft}>
                      <Text style={styles.rowDate}>{s.date} · {s.time}</Text>
                      <Text style={styles.rowSteps}>{s.steps.toLocaleString('es-MX')} pasos</Text>
                      <View style={styles.rowMeta}>
                        <Text style={styles.rowMetaText}>{s.calories} kcal</Text>
                        <Text style={styles.rowMetaDot}>·</Text>
                        <Text style={styles.rowMetaText}>{s.distance_km.toFixed(2)} km</Text>
                        <Text style={styles.rowMetaDot}>·</Text>
                        <Text style={styles.rowMetaText}>{s.active_minutes} min</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleDelete(s.id)} style={styles.deleteBtn} activeOpacity={0.7}>
                      <Text style={styles.deleteBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                  {i < sessions.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  headerLeft: { flex: 1 },
  title: { fontSize: Platform.OS === 'ios' ? 20 : 22, fontWeight: '800', color: Colors.white },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  clearBtn: {
    backgroundColor: 'rgba(248,113,113,0.25)', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(248,113,113,0.5)',
  },
  clearBtnText: { color: '#fca5a5', fontSize: 13, fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyIcon: { fontSize: 52 },
  emptyText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  emptySubtext: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  card: {
    backgroundColor: Colors.cardBgSolid, borderRadius: 20, overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }),
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  rowLeft: { flex: 1, gap: 3 },
  rowDate: { fontSize: 11, color: Colors.textGray },
  rowSteps: { fontSize: 17, fontWeight: '700', color: Colors.textDark },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  rowMetaText: { fontSize: 12, color: Colors.textGray },
  rowMetaDot: { fontSize: 12, color: '#ccc' },
  deleteBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(239,68,68,0.12)', alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { color: '#ef4444', fontSize: 13, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginLeft: 16 },
});
