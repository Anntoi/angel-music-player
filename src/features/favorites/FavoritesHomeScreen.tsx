import React from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { SongRow } from '../../components/SongRow';
import { EmptyState } from '../../components/EmptyState';
import { useMusic } from '../../state/MusicProvider';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export const FavoritesHomeScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const { songs, currentSong, isPlaying, playSong, toggleFavorite } = useMusic();
  const favorites = songs.filter((song) => song.isFavorite);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>VOTRE SÉLECTION</Text>
        <Text style={[styles.title, { color: colors.text.primary }]}>Favoris</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {favorites.length} {favorites.length > 1 ? 'morceaux enregistrés' : 'morceau enregistré'}
        </Text>

        {favorites.length === 0 ? (
          <EmptyState
            title="Vos favoris apparaîtront ici"
            message="Touchez le menu d’un morceau dans votre bibliothèque pour l’ajouter à vos favoris."
            icon={<Ionicons name="heart-outline" size={44} color={colors.text.tertiary} />}
          />
        ) : (
          <View style={[styles.list, { backgroundColor: colors.surface.default }]}>
            {favorites.map((song, index) => (
              <View key={song.id}>
                {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border.default }]} />}
                <SongRow
                  title={song.title}
                  artist={song.artist}
                  album={song.album}
                  coverArt={song.coverArt ?? undefined}
                  isPlaying={currentSong?.id === song.id && isPlaying}
                  onPress={() => {
                    void playSong(song).catch((error: unknown) =>
                      Alert.alert('Lecture impossible', error instanceof Error ? error.message : 'Le fichier ne peut pas être lu.'),
                    );
                    navigation.getParent()?.navigate('NowPlaying' as never);
                  }}
                  onMenuPress={() => {
                    void toggleFavorite(song).catch((error: unknown) =>
                      Alert.alert('Favori non modifié', error instanceof Error ? error.message : 'Une erreur est survenue.'),
                    );
                  }}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, marginBottom: 5 },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7 },
  subtitle: { fontSize: 15, marginTop: 6, marginBottom: 26 },
  list: { borderRadius: 16, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 82 },
});
