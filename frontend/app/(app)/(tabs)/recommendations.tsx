import { FootprintIcon } from '../../../components/Icons';
import { RecommendationsSkeleton } from '../../../components/Skeleton';
import React, { useEffect, useState } from 'react';
import {
  Platform, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../../../components/ScreenBackground';
import { Colors } from '../../../constants/colors';
import { fetchWithAuth } from '../../../constants/api';

interface Recommendation { id: number; title: string; description: string }

const FALLBACK: Recommendation[] = [
  { id: 1, title: 'Postura correcta', description: 'Mantén la espalda recta, hombros relajados y mirada al frente.' },
  { id: 2, title: 'Paso natural', description: 'Camina con pasos cómodos y naturales, aterrizando con el talón.' },
  { id: 3, title: 'Movimiento de brazos', description: 'Balancea los brazos de manera coordinada con tus piernas.' },
  { id: 4, title: 'Calzado adecuado', description: 'Usa zapatos con buen soporte y amortiguación para evitar lesiones.' },
  { id: 5, title: 'Ritmo constante', description: 'Mantén un ritmo regular. Puedes usar música para mantener la cadencia.' },
  { id: 6, title: 'Calentamiento y estiramiento', description: 'Inicia despacio y estira al finalizar para prevenir lesiones musculares.' },
  { id: 7, title: 'Hidratación', description: 'Bebe agua antes, durante y después de caminar.' },
  { id: 8, title: 'Superficie', description: 'Prefiere superficies planas y firmes. Camina en parques o aceras seguras.' },
  { id: 9, title: 'Consistencia', description: 'La constancia es clave. Intenta caminar todos los días, aunque sea 20 minutos.' },
  { id: 10, title: 'Salud', description: 'Consulta a tu médico si tienes condiciones de salud antes de iniciar cualquier rutina.' },
];

export default function Recommendations() {
  const [items, setItems] = useState<Recommendation[]>(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchWithAuth('/recommendations');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) setItems(data);
        }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Recomendaciones</Text>
          <Text style={styles.subtitle}>Tips para caminar mejor</Text>
        </View>

        {loading ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <RecommendationsSkeleton />
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              {items.map((item, index) => (
                <View key={item.id}>
                  <View style={styles.item}>
                    <View style={styles.numberBadge}><Text style={styles.number}>{item.id}</Text></View>
                    <View style={styles.itemContent}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <Text style={styles.itemDesc}>{item.description}</Text>
                    </View>
                  </View>
                  {index < items.length - 1 && <View style={styles.itemDivider} />}
                </View>
              ))}
            </View>
            <View style={styles.footer}>
              <FootprintIcon size={28} color="rgba(255,255,255,0.5)" />
              <Text style={styles.footerMsg}>¡Pequeñas acciones, grandes cambios!</Text>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: Platform.OS === 'ios' ? 20 : 22, fontWeight: '800', color: Colors.white },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  list: { paddingHorizontal: 20, paddingBottom: 32 },
  card: {
    backgroundColor: Colors.cardBgSolid, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 3 } }),
  },
  item: { flexDirection: 'row', paddingVertical: 14, alignItems: 'flex-start', gap: 12 },
  numberBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryDark, alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0 },
  number: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: Platform.OS === 'ios' ? 14 : 15, fontWeight: '700', color: Colors.textDark, marginBottom: 3 },
  itemDesc: { fontSize: 13, color: Colors.textGray, lineHeight: 18 },
  itemDivider: { height: 1, backgroundColor: '#F0F0F0', marginLeft: 40 },
  footer: { alignItems: 'center', paddingVertical: 24, gap: 4 },
  footerMsg: { color: Colors.textMuted, fontSize: 13, fontStyle: 'italic' },
});
