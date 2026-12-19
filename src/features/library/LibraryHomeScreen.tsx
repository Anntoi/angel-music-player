import React from 'react';
import {
  ActivityIndicator,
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
import { SongRow } from '../../components/SongRow';
import { EmptyState } from '../../components/EmptyState';
import { useMusic } from '../../state/MusicProvider';

export const LibraryHomeScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const {
    songs,
    mostPlayedSongs,
    currentSong,
    isPlaying,
    isLoading,
    error,
    importSongs,
    playSong,
    toggleFavorite,
    removeSong,
    clearError,
  } = useMusic();

  const handleImport = async () => {
    try {
      await importSongs();
    } catch (importError) {
      Alert.alert(
        'Import impossible',
        importError instanceof Error ? importError.message : 'Une erreur est survenue pendant l’import.',
      );
    }
  };

  const openSongActions = (songId: string) => {
    const song = songs.find((item) => item.id === songId);
    if (!song) return;
    Alert.alert(song.title, undefined, [
      {
        text: song.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris',
        onPress: () => {
          void toggleFavorite(song).catch((actionError: unknown) =>
            Alert.alert('Favori non modifié', actionError instanceof Error ? actionError.message : 'Une erreur est survenue.'),
          );
        },
      },
      {
        text: 'Supprimer de la bibliothèque',
        style: 'destructive',
        onPress: () => {
          void removeSong(song).catch((actionError: unknown) =>
            Alert.alert('Suppression impossible', actionError instanceof Error ? actionError.message : 'Une erreur est survenue.'),
          );
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topLine}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>VOTRE MUSIQUE</Text>
            <Text style={[styles.title, { color: colors.text.primary }]}>Bibliothèque</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Importer des morceaux"
            onPress={() => void handleImport()}
            style={[styles.addButton, { backgroundColor: colors.brand.primary }]}
          >
            <Ionicons name="add" size={25} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => void handleImport()}
          style={[styles.importCard, { backgroundColor: colors.surface.default, borderColor: colors.border.default }]}
        >
          <View style={[styles.importIcon, { backgroundColor: colors.brand.primary + '18' }]}>
            <Ionicons name="arrow-down-circle" size={23} color={colors.brand.primary} />
          </View>
          <View style={styles.importText}>
            <Text style={[styles.importTitle, { color: colors.text.primary }]}>Ajouter de la musique</Text>
            <Text style={[styles.importSubtitle, { color: colors.text.secondary }]}>Importer des fichiers depuis votre appareil</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
        </TouchableOpacity>

        <View style={styles.quickLinks}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate('Playlists' as never)}
            style={[styles.quickLink, { backgroundColor: colors.surface.default }]}
          >
            <Ionicons name="albums-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>Playlists</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate('ListeningHistory' as never)}
            style={[styles.quickLink, { backgroundColor: colors.surface.default }]}
          >
            <Ionicons name="time-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>Historique</Text>
          </TouchableOpacity>
        </View>

        {mostPlayedSongs.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Les plus écoutés</Text>
            </View>
            <View style={[styles.songList, { backgroundColor: colors.surface.default }]}>
              {mostPlayedSongs.map((song, index) => (
                <View key={song.id}>
                  {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border.default }]} />}
                  <SongRow
                    title={song.title}
                    artist={song.artist}
                    album={song.album}
                    rightLabel={`${song.playCount} écoute${song.playCount > 1 ? 's' : ''}`}
                    coverArt={song.coverArt ?? undefined}
                    isPlaying={currentSong?.id === song.id && isPlaying}
                    onPress={() => {
                      void playSong(song).catch((playError: unknown) =>
                        Alert.alert('Lecture impossible', playError instanceof Error ? playError.message : 'Le fichier ne peut pas être lu.'),
                      );
                      navigation.getParent()?.navigate('NowPlaying' as never);
                    }}
                  />
                </View>
              ))}
            </View>
          </>
        )}

        {error && (
          <TouchableOpacity
            accessibilityRole="alert"
            onPress={clearError}
            style={[styles.errorBanner, { backgroundColor: colors.error + '18' }]}
          >
            <Text style={[styles.errorText, { color: colors.error }]}>{error}  ·  Fermer</Text>
          </TouchableOpacity>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Morceaux</Text>
          <Text style={[styles.count, { color: colors.text.tertiary }]}>{songs.length}</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator color={colors.brand.primary} style={styles.loading} />
        ) : songs.length === 0 ? (
          <EmptyState
            title="Votre bibliothèque commence ici"
            message="Importez vos fichiers audio. Ils restent enregistrés uniquement sur cet appareil."
            icon={<Ionicons name="musical-notes-outline" size={44} color={colors.text.tertiary} />}
          />
        ) : (
          <View style={[styles.songList, { backgroundColor: colors.surface.default }]}>
            {songs.map((song, index) => (
              <View key={song.id}>
                {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border.default }]} />}
                <SongRow
                  title={song.title}
                  artist={song.artist}
                  album={song.album}
                  coverArt={song.coverArt ?? undefined}
                  isPlaying={currentSong?.id === song.id && isPlaying}
                  onPress={() => {
                    void playSong(song).catch((playError: unknown) =>
                      Alert.alert('Lecture impossible', playError instanceof Error ? playError.message : 'Le fichier ne peut pas être lu.'),
                    );
                    navigation.getParent()?.navigate('NowPlaying' as never);
                  }}
                  onMenuPress={() => openSongActions(song.id)}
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
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, marginBottom: 5 },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7 },
  addButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  importCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  importIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  importText: { flex: 1 },
  importTitle: { fontSize: 15, fontWeight: '600', marginBottom: 3 },
  importSubtitle: { fontSize: 12 },
  quickLinks: { flexDirection: 'row', gap: 12, marginTop: -16, marginBottom: 28 },
  quickLink: { flex: 1, minHeight: 52, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 9 },
  quickLinkText: { fontSize: 13, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12, gap: 8 },
  sectionTitle: { fontSize: 21, fontWeight: '700', letterSpacing: -0.3 },
  count: { fontSize: 14 },
  songList: { borderRadius: 16, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 82 },
  loading: { marginTop: 34 },
  errorBanner: { padding: 12, borderRadius: 12, marginBottom: 16 },
  errorText: { fontSize: 13 },
});
