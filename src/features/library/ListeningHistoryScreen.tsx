import React from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../components/EmptyState';
import { SongRow } from '../../components/SongRow';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { useMusic } from '../../state/MusicProvider';

export const ListeningHistoryScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const { listeningHistory, songs, playSong } = useMusic();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Retour à la bibliothèque"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>VOTRE MUSIQUE</Text>
          <Text style={[styles.title, { color: colors.text.primary }]}>Historique d’écoute</Text>
        </View>
      </View>
      <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
        Les 50 derniers morceaux lancés sur cet appareil.
      </Text>

      {listeningHistory.length === 0 ? (
        <EmptyState
          title="Aucune écoute enregistrée"
          message="Les morceaux que vous lancerez apparaîtront ici."
          icon={<Ionicons name="time-outline" size={44} color={colors.text.tertiary} />}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.songList, { backgroundColor: colors.surface.default }]}>
            {listeningHistory.map((entry, index) => {
              const song = songs.find((item) => item.id === entry.songId);
              if (!song) return null;

              return (
                <View key={entry.id}>
                  {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border.default }]} />}
                  <SongRow
                    title={entry.title}
                    artist={entry.artist}
                    coverArt={entry.coverArt ?? undefined}
                    rightLabel={formatPlayedAt(entry.playedAt)}
                    onPress={() => {
                      void playSong(song).catch((playError: unknown) =>
                        Alert.alert(
                          'Lecture impossible',
                          playError instanceof Error ? playError.message : 'Le fichier ne peut pas être lu.',
                        ),
                      );
                    }}
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

function formatPlayedAt(timestamp: number): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 },
  backButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 3 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 18 },
  listContent: { paddingHorizontal: 20, paddingBottom: 32 },
  songList: { borderRadius: 16, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 82 },
});
