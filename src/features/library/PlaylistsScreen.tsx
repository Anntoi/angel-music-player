import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { EmptyState } from '../../components/EmptyState';
import { SongRow } from '../../components/SongRow';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { Song, useMusic } from '../../state/MusicProvider';

interface PlaylistListItem {
  id: string;
  name: string;
  createdAt: number;
  songCount: number;
}

type PlaylistSongRow = Omit<Song, 'isFavorite'> & {
  isFavorite: number;
  position: number;
};

type PlaylistModal = 'create' | 'add-songs' | null;

export const PlaylistsScreen = () => {
  const colors = useThemeColors();
  const database = useSQLiteContext();
  const navigation = useNavigation();
  const { songs, playSong } = useMusic();
  const [playlists, setPlaylists] = useState<PlaylistListItem[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistListItem | null>(null);
  const [playlistSongs, setPlaylistSongs] = useState<Song[]>([]);
  const [modal, setModal] = useState<PlaylistModal>(null);
  const [playlistName, setPlaylistName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const refreshPlaylists = useCallback(async () => {
    const savedPlaylists = await database.getAllAsync<PlaylistListItem>(
      `SELECT playlists.id, playlists.name, playlists.createdAt,
        COUNT(playlist_songs.songId) AS songCount
      FROM playlists
      LEFT JOIN playlist_songs ON playlist_songs.playlistId = playlists.id
      GROUP BY playlists.id
      ORDER BY playlists.createdAt DESC`,
    );
    setPlaylists(savedPlaylists);
  }, [database]);

  const loadPlaylistSongs = useCallback(async (playlistId: string) => {
    const savedSongs = await database.getAllAsync<PlaylistSongRow>(
      `SELECT songs.id, songs.title, songs.artist, songs.album, songs.coverArt,
        songs.uri, songs.addedAt, songs.isFavorite, playlist_songs.position
      FROM playlist_songs
      INNER JOIN songs ON songs.id = playlist_songs.songId
      WHERE playlist_songs.playlistId = ?
      ORDER BY playlist_songs.position, playlist_songs.addedAt`,
      playlistId,
    );
    return savedSongs.map((song) => ({
      ...song,
      isFavorite: song.isFavorite === 1,
    }));
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      void refreshPlaylists()
        .catch((loadError: unknown) => {
          if (!active) return;
          reportDatabaseError('Impossible de charger les playlists', loadError);
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
      return () => {
        active = false;
      };
    }, [refreshPlaylists]),
  );

  useEffect(() => {
    if (!selectedPlaylist) return;

    let active = true;
    void loadPlaylistSongs(selectedPlaylist.id)
      .then((savedSongs) => {
        if (active) setPlaylistSongs(savedSongs);
      })
      .catch((loadError: unknown) => {
        if (active) reportDatabaseError('Impossible de charger les morceaux de la playlist', loadError);
      });
    return () => {
      active = false;
    };
  }, [loadPlaylistSongs, selectedPlaylist]);

  const handleCreatePlaylist = async () => {
    const name = playlistName.trim();
    if (!name) {
      Alert.alert('Nom manquant', 'Saisissez un nom pour la playlist.');
      return;
    }

    const playlist: PlaylistListItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      name,
      createdAt: Date.now(),
      songCount: 0,
    };

    try {
      await database.runAsync(
        'INSERT INTO playlists (id, name, createdAt) VALUES (?, ?, ?)',
        playlist.id,
        playlist.name,
        playlist.createdAt,
      );
    } catch (createError) {
      reportDatabaseError('Impossible de créer la playlist', createError);
      return;
    }

    setPlaylists((currentPlaylists) => [playlist, ...currentPlaylists]);
    setSelectedPlaylist(playlist);
    setPlaylistName('');
    setModal(null);
  };

  const handleDeletePlaylist = () => {
    if (!selectedPlaylist) return;
    Alert.alert(
      'Supprimer cette playlist ?',
      'Les morceaux resteront dans votre bibliothèque.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void database.runAsync('DELETE FROM playlists WHERE id = ?', selectedPlaylist.id)
              .then(() => {
                setSelectedPlaylist(null);
                setPlaylistSongs([]);
                void refreshPlaylists().catch((refreshError: unknown) => {
                  reportDatabaseError('Playlist supprimée, mais la liste n’a pas pu être actualisée', refreshError);
                });
              })
              .catch((deleteError: unknown) => {
                reportDatabaseError('Impossible de supprimer la playlist', deleteError);
              });
          },
        },
      ],
    );
  };

  const handleAddSong = async (song: Song) => {
    if (!selectedPlaylist) return;
    try {
      await database.runAsync(
        `INSERT INTO playlist_songs (playlistId, songId, position, addedAt)
        SELECT ?, ?, COALESCE(MAX(position), -1) + 1, ?
        FROM playlist_songs
        WHERE playlistId = ?`,
        selectedPlaylist.id,
        song.id,
        currentTimestamp(),
        selectedPlaylist.id,
      );
    } catch (addError) {
      reportDatabaseError('Impossible d’ajouter le morceau à la playlist', addError);
      return;
    }

    setPlaylists((currentPlaylists) => currentPlaylists.map((playlist) =>
      playlist.id === selectedPlaylist.id
        ? { ...playlist, songCount: playlist.songCount + 1 }
        : playlist,
    ));
    setModal(null);
    try {
      setPlaylistSongs(await loadPlaylistSongs(selectedPlaylist.id));
    } catch (refreshError) {
      reportDatabaseError('Morceau ajouté, mais la playlist n’a pas pu être actualisée', refreshError);
    }
  };

  const handleRemoveSong = (song: Song) => {
    if (!selectedPlaylist) return;
    Alert.alert('Retirer ce morceau ?', song.title, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer',
        style: 'destructive',
        onPress: () => {
          void database.runAsync(
            'DELETE FROM playlist_songs WHERE playlistId = ? AND songId = ?',
            selectedPlaylist.id,
            song.id,
          ).then(() => {
            setPlaylistSongs((currentSongs) => currentSongs.filter((current) => current.id !== song.id));
            setPlaylists((currentPlaylists) => currentPlaylists.map((playlist) =>
              playlist.id === selectedPlaylist.id
                ? { ...playlist, songCount: Math.max(0, playlist.songCount - 1) }
                : playlist,
            ));
          }).catch((removeError: unknown) => {
            reportDatabaseError('Impossible de retirer le morceau', removeError);
          });
        },
      },
    ]);
  };

  const availableSongs = songs.filter((song) =>
    !playlistSongs.some((playlistSong) => playlistSong.id === song.id),
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={selectedPlaylist ? 'Retour aux playlists' : 'Retour à la bibliothèque'}
          onPress={() => {
            if (selectedPlaylist) {
              setPlaylistSongs([]);
              setSelectedPlaylist(null);
            } else {
              navigation.goBack();
            }
          }}
          style={styles.headerButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>VOTRE MUSIQUE</Text>
          <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={1}>
            {selectedPlaylist?.name ?? 'Playlists'}
          </Text>
        </View>
        {selectedPlaylist ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Supprimer la playlist"
            onPress={handleDeletePlaylist}
            style={styles.headerButton}
          >
            <Ionicons name="trash-outline" size={21} color={colors.error} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Créer une playlist"
            onPress={() => setModal('create')}
            style={[styles.createButton, { backgroundColor: colors.brand.primary }]}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {selectedPlaylist ? (
          <>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              {playlistSongs.length} morceau{playlistSongs.length === 1 ? '' : 'x'}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setModal('add-songs')}
              style={[styles.addSongsButton, { backgroundColor: colors.surface.default }]}
            >
              <Ionicons name="add-circle-outline" size={22} color={colors.brand.primary} />
              <Text style={[styles.addSongsText, { color: colors.brand.primary }]}>Ajouter des morceaux</Text>
            </TouchableOpacity>

            {playlistSongs.length === 0 ? (
              <EmptyState
                title="Cette playlist est vide"
                message="Ajoutez-y des morceaux de votre bibliothèque."
                icon={<Ionicons name="musical-notes-outline" size={44} color={colors.text.tertiary} />}
              />
            ) : (
              <View style={[styles.songList, { backgroundColor: colors.surface.default }]}>
                {playlistSongs.map((song, index) => (
                  <View key={song.id}>
                    {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border.default }]} />}
                    <SongRow
                      title={song.title}
                      artist={song.artist}
                      album={song.album}
                      coverArt={song.coverArt ?? undefined}
                      onPress={() => {
                        void playSong(song).catch((playError: unknown) =>
                          Alert.alert('Lecture impossible', getErrorMessage(playError)),
                        );
                        navigation.getParent()?.navigate('NowPlaying' as never);
                      }}
                      onMenuPress={() => handleRemoveSong(song)}
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        ) : isLoading ? (
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>Chargement des playlists…</Text>
        ) : playlists.length === 0 ? (
          <EmptyState
            title="Aucune playlist pour l’instant"
            message="Créez une playlist pour organiser vos morceaux."
            icon={<Ionicons name="albums-outline" size={44} color={colors.text.tertiary} />}
          />
        ) : (
          <View style={styles.playlistList}>
            {playlists.map((playlist) => (
              <TouchableOpacity
                key={playlist.id}
                accessibilityRole="button"
                onPress={() => setSelectedPlaylist(playlist)}
                style={[styles.playlistCard, { backgroundColor: colors.surface.default }]}
              >
                <View style={[styles.playlistIcon, { backgroundColor: colors.brand.primary + '18' }]}>
                  <Ionicons name="musical-notes" size={22} color={colors.brand.primary} />
                </View>
                <View style={styles.playlistInfo}>
                  <Text style={[styles.playlistName, { color: colors.text.primary }]} numberOfLines={1}>
                    {playlist.name}
                  </Text>
                  <Text style={[styles.playlistCount, { color: colors.text.secondary }]}>
                    {playlist.songCount} morceau{playlist.songCount === 1 ? '' : 'x'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={modal !== null}
        onRequestClose={() => setModal(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            accessibilityLabel="Fermer"
            onPress={() => setModal(null)}
            style={styles.modalBackdrop}
          />
          <View style={[styles.modalCard, { backgroundColor: colors.surface.elevated }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
                {modal === 'create' ? 'Nouvelle playlist' : 'Ajouter des morceaux'}
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                onPress={() => setModal(null)}
              >
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            {modal === 'create' ? (
              <>
                <TextInput
                  accessibilityLabel="Nom de la playlist"
                  autoFocus
                  maxLength={60}
                  onChangeText={setPlaylistName}
                  onSubmitEditing={() => void handleCreatePlaylist()}
                  placeholder="Nom de la playlist"
                  placeholderTextColor={colors.text.tertiary}
                  returnKeyType="done"
                  style={[styles.nameInput, { backgroundColor: colors.surface.default, color: colors.text.primary }]}
                  value={playlistName}
                />
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => void handleCreatePlaylist()}
                  style={[styles.saveButton, { backgroundColor: colors.brand.primary }]}
                >
                  <Text style={styles.saveButtonText}>Créer</Text>
                </TouchableOpacity>
              </>
            ) : availableSongs.length === 0 ? (
              <EmptyState
                title={songs.length === 0 ? 'Bibliothèque vide' : 'Tous les morceaux sont déjà ajoutés'}
                message={songs.length === 0 ? 'Importez des morceaux avant de remplir cette playlist.' : undefined}
                icon={<Ionicons name="musical-notes-outline" size={40} color={colors.text.tertiary} />}
              />
            ) : (
              <ScrollView style={styles.availableSongList} keyboardShouldPersistTaps="handled">
                {availableSongs.map((song) => (
                  <SongRow
                    key={song.id}
                    title={song.title}
                    artist={song.artist}
                    album={song.album}
                    coverArt={song.coverArt ?? undefined}
                    onPress={() => void handleAddSong(song)}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

function reportDatabaseError(title: string, error: unknown) {
  const message = getErrorMessage(error);
  console.error(`[AngelMusicPlayer] ${title}`, { error: message });
  Alert.alert(title, message);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

function currentTimestamp(): number {
  return Date.now();
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  headerButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  headerTitleContainer: { flex: 1, minWidth: 0, paddingHorizontal: 8 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 3 },
  title: { fontSize: 24, fontWeight: '700' },
  createButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, padding: 20, paddingTop: 8, paddingBottom: 32 },
  subtitle: { fontSize: 14, marginBottom: 16 },
  playlistList: { gap: 10 },
  playlistCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 14 },
  playlistIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  playlistInfo: { flex: 1, minWidth: 0 },
  playlistName: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  playlistCount: { fontSize: 12 },
  addSongsButton: { minHeight: 48, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 16 },
  addSongsText: { fontSize: 14, fontWeight: '600' },
  songList: { borderRadius: 16, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 82 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  modalCard: { maxHeight: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 28 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  nameInput: { minHeight: 50, borderRadius: 12, paddingHorizontal: 14, fontSize: 16, marginBottom: 12 },
  saveButton: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  saveButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  availableSongList: { maxHeight: 480 },
});
