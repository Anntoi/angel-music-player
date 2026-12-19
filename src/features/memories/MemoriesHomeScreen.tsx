import React from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { EmptyState } from '../../components/EmptyState';
import { useMusic } from '../../state/MusicProvider';

export const MemoriesHomeScreen = () => {
  const colors = useThemeColors();
  const { memories, removeMemory } = useMusic();

  const confirmDelete = (memoryId: string, songTitle: string) => {
    Alert.alert('Supprimer ce souvenir ?', songTitle, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void removeMemory(memoryId).catch((error: unknown) =>
            Alert.alert('Suppression impossible', error instanceof Error ? error.message : 'Une erreur est survenue.'),
          );
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>VOTRE JOURNAL MUSICAL</Text>
        <Text style={[styles.title, { color: colors.text.primary }]}>Souvenirs</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {memories.length ? 'Les moments que vous avez associés à vos morceaux.' : 'Un morceau peut garder le souvenir d’un instant.'}
        </Text>

        {memories.length === 0 ? (
          <EmptyState
            title="Votre histoire musicale commence ici"
            message="Pendant l’écoute, ouvrez le lecteur et ajoutez un souvenir à un morceau."
            icon={<Ionicons name="heart-outline" size={44} color={colors.text.tertiary} />}
          />
        ) : (
          <View style={styles.memoryList}>
            {memories.map((memory) => (
              <View
                key={memory.id}
                style={[styles.card, { backgroundColor: colors.surface.default }]}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.musicIcon, { backgroundColor: colors.brand.primary + '18' }]}>
                    <Ionicons name="musical-note" size={19} color={colors.brand.primary} />
                  </View>
                  <View style={styles.songInfo}>
                    <Text style={[styles.songTitle, { color: colors.text.primary }]} numberOfLines={1}>{memory.songTitle}</Text>
                    <Text style={[styles.artist, { color: colors.text.secondary }]} numberOfLines={1}>{memory.songArtist}</Text>
                  </View>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer le souvenir pour ${memory.songTitle}`}
                    onPress={() => confirmDelete(memory.id, memory.songTitle)}
                    style={styles.deleteButton}
                  >
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.tertiary} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.note, { color: colors.text.primary }]}>{memory.note}</Text>
                <View style={styles.cardFooter}>
                  <View style={[styles.moodBadge, { backgroundColor: colors.brand.secondary + '18' }]}>
                    <Text style={[styles.mood, { color: colors.brand.secondary }]}>{memory.mood}</Text>
                  </View>
                  <Text style={[styles.date, { color: colors.text.tertiary }]}>{formatDate(memory.createdAt)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(timestamp));
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, marginBottom: 5 },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 24 },
  memoryList: { gap: 12 },
  card: { padding: 16, borderRadius: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  musicIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  songInfo: { flex: 1 },
  songTitle: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  artist: { fontSize: 13 },
  deleteButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  moodBadge: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 12 },
  mood: { fontSize: 12, fontWeight: '600' },
  date: { fontSize: 12 },
});
