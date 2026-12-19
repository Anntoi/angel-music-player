import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { useMusic } from '../../state/MusicProvider';

type SessionType = {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
};
const SESSION_TYPES: SessionType[] = [
  { id: 'focus', title: 'Concentration', description: 'Pour travailler et rester focalisé', icon: 'briefcase-outline', color: '#5856D6' },
  { id: 'relax', title: 'Détente', description: 'Pour se relaxer et se reposer', icon: 'moon-outline', color: '#007AFF' },
  { id: 'motivate', title: 'Motivation', description: 'Pour booster votre énergie', icon: 'flash-outline', color: '#34C759' },
  { id: 'discover', title: 'Redécouverte', description: 'Pour explorer votre bibliothèque', icon: 'sparkles-outline', color: '#FF9F0A' },
];
const DURATIONS = [15, 30, 60];

export const SessionsHomeScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const { songs, activeSession, startSession, endSession } = useMusic();
  const [duration, setDuration] = useState(30);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!activeSession) return;
    const updateTime = () => setNow(Date.now());
    const initialUpdate = setTimeout(updateTime, 0);
    const interval = setInterval(updateTime, 1000);
    return () => {
      clearTimeout(initialUpdate);
      clearInterval(interval);
    };
  }, [activeSession]);

  const beginSession = async (intention: string) => {
    try {
      await startSession(intention, duration);
      navigation.getParent()?.getParent()?.navigate('NowPlaying' as never);
    } catch (error) {
      Alert.alert('Session impossible', error instanceof Error ? error.message : 'Une erreur est survenue.');
    }
  };

  const remainingSeconds = activeSession ? Math.max(0, Math.ceil((activeSession.endsAt - now) / 1000)) : 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>ÉCOUTER AUTREMENT</Text>
        <Text style={[styles.title, { color: colors.text.primary }]}>Sessions</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          Une sélection aléatoire de votre musique, pour le temps que vous choisissez.
        </Text>

        {activeSession && (
          <View style={[styles.activeCard, { backgroundColor: colors.brand.primary }]}>
            <View style={styles.activeInfo}>
              <Text style={styles.activeEyebrow}>SESSION EN COURS</Text>
              <Text style={styles.activeTitle}>{activeSession.intention}</Text>
              <Text style={styles.activeTimer}>{formatRemaining(remainingSeconds)} restantes</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Terminer la session"
              onPress={() => {
                void endSession().catch((error: unknown) =>
                  Alert.alert('Session non terminée', error instanceof Error ? error.message : 'Une erreur est survenue.'),
                );
              }}
              style={styles.stopButton}
            >
              <Ionicons name="stop" size={19} color={colors.brand.primary} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Durée</Text>
        <View style={styles.durations}>
          {DURATIONS.map((minutes) => {
            const selected = duration === minutes;
            return (
              <TouchableOpacity
                key={minutes}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setDuration(minutes)}
                style={[
                  styles.durationChip,
                  {
                    backgroundColor: selected ? colors.brand.primary : colors.surface.default,
                    borderColor: selected ? colors.brand.primary : colors.border.default,
                  },
                ]}
              >
                <Text style={{ color: selected ? '#FFFFFF' : colors.text.secondary, fontSize: 14, fontWeight: '600' }}>
                  {minutes} min
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Choisir une intention</Text>
        <View style={styles.sessionsGrid}>
          {SESSION_TYPES.map((session) => (
            <TouchableOpacity
              key={session.id}
              accessibilityRole="button"
              accessibilityLabel={`Démarrer une session ${session.title}, ${duration} minutes`}
              disabled={Boolean(activeSession)}
              onPress={() => void beginSession(session.title)}
              style={[
                styles.sessionCard,
                {
                  backgroundColor: colors.surface.default,
                  borderColor: colors.border.default,
                  opacity: activeSession ? 0.55 : 1,
                },
              ]}
            >
              <View style={[styles.sessionIcon, { backgroundColor: session.color + '18' }]}>
                <Ionicons name={session.icon} size={22} color={session.color} />
              </View>
              <Text style={[styles.sessionTitle, { color: colors.text.primary }]}>{session.title}</Text>
              <Text style={[styles.sessionDescription, { color: colors.text.secondary }]}>{session.description}</Text>
              <View style={styles.startRow}>
                <Text style={[styles.startText, { color: colors.brand.primary }]}>Démarrer</Text>
                <Ionicons name="arrow-forward" size={15} color={colors.brand.primary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.libraryHint, { color: colors.text.tertiary }]}>
          {songs.length} {songs.length === 1 ? 'morceau disponible' : 'morceaux disponibles'} · sélection mélangée automatiquement
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

function formatRemaining(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, marginBottom: 5 },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 24 },
  activeCard: { minHeight: 105, borderRadius: 18, padding: 17, flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  activeInfo: { flex: 1 },
  activeEyebrow: { color: '#FFFFFFB3', fontSize: 10, fontWeight: '700', letterSpacing: 0.9, marginBottom: 5 },
  activeTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  activeTimer: { color: '#FFFFFFE0', fontSize: 13, fontVariant: ['tabular-nums'] },
  stopButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 7 },
  durations: { flexDirection: 'row', gap: 9, marginBottom: 20 },
  durationChip: { minHeight: 40, minWidth: 82, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  sessionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sessionCard: { width: '48%', minHeight: 175, borderWidth: StyleSheet.hairlineWidth, borderRadius: 17, padding: 14 },
  sessionIcon: { width: 42, height: 42, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  sessionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 5 },
  sessionDescription: { fontSize: 12, lineHeight: 17, minHeight: 34 },
  startRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  startText: { fontSize: 12, fontWeight: '600' },
  libraryHint: { fontSize: 12, marginTop: 20, textAlign: 'center' },
});
