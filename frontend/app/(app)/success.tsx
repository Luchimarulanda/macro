import { useRouter } from 'expo-router';
import { FootprintIcon } from '../../components/Icons';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '../../components/ScreenBackground';
import { Colors } from '../../constants/colors';

export default function Success() {
  const router = useRouter();

  return (
    <ScreenBackground source="app">
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={styles.iconCircle}>
            <FootprintIcon size={52} />
          </View>
          <Text style={styles.title}>¡Registro exitoso!</Text>
          <Text style={styles.subtitle}>
            Tus metas han sido guardadas correctamente.{'\n'}
            ¡Empieza a alcanzar tus objetivos hoy!
          </Text>
          <TouchableOpacity
            style={styles.recButton}
            onPress={() => router.replace('/(app)/(tabs)/recommendations')}
            activeOpacity={0.85}
          >
            <Text style={styles.recText}>Recomendaciones</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeButton} onPress={() => router.replace('/(app)/(tabs)/home')} activeOpacity={0.7}>
            <Text style={styles.homeText}>Ir al inicio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  iconCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 28, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  footprint: { fontSize: 52 },
  title: { fontSize: Platform.OS === 'ios' ? 26 : 28, fontWeight: '800', color: Colors.white, marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 40 },
  recButton: {
    backgroundColor: Colors.buttonLight,
    borderRadius: Platform.OS === 'ios' ? 14 : 12,
    paddingVertical: 15, paddingHorizontal: 48, marginBottom: 14,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6 },
      android: { elevation: 4 },
    }),
  },
  recText: { color: Colors.primaryDark, fontSize: 16, fontWeight: '700' },
  homeButton: { paddingVertical: 12 },
  homeText: { color: Colors.textMuted, fontSize: 14, textDecorationLine: 'underline' },
});
