import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { useMusic } from '../../state/MusicProvider';

export const NowPlayingScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const {
    currentSong,
    currentTime,
    duration,
    isAudioLoading,
    isPlaying,
    error,
    songs,
    togglePlayback,
    playNext,
    playPrevious,
    seekTo,
    toggleFavorite,
    addMemory,
  } = useMusic();
  const [progressWidth, setProgressWidth] = useState(1);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [memoryNote, setMemoryNote] = useState('');
  const [memoryMood, setMemoryMood] = useState('Calme');
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;
  const moods = ['Joie', 'Calme', 'Nostalgie', 'Énergie'];

  const handleSeek = (locationX: number) => {
    if (duration > 0) {
      void seekTo(Math.max(0, Math.min(locationX / progressWidth, 1)) * duration).catch((error: unknown) =>
        Alert.alert('Position non modifiée', error instanceof Error ? error.message : 'Impossible de déplacer la lecture.'),
      );
    }
  };

  const handlePlayback = () => {
    void togglePlayback().catch((error: unknown) =>
      Alert.alert('Lecture impossible', error instanceof Error ? error.message : 'Le fichier ne peut pas être lu.'),
    );
  };

  const handleFavorite = () => {
    if (!currentSong) return;
    void toggleFavorite(currentSong).catch((error: unknown) =>
      Alert.alert('Favori non modifié', error instanceof Error ? error.message : 'Une erreur est survenue.'),
    );
  };

  const handleSkip = (direction: 'previous' | 'next') => {
    const action = direction === 'previous' ? playPrevious : playNext;
    void action().catch((error: unknown) =>
      Alert.alert('Lecture impossible', error instanceof Error ? error.message : 'Impossible de changer de morceau.'),
    );
  };

  const handleSaveMemory = async () => {
    if (!currentSong || !memoryNote.trim()) {
      Alert.alert('Ajoutez une note', 'Écrivez quelques mots pour enregistrer ce souvenir.');
      return;
    }
    try {
      await addMemory(currentSong, memoryNote, memoryMood);
      setMemoryNote('');
      setMemoryVisible(false);
    } catch (error) {
      Alert.alert('Souvenir non enregistré', error instanceof Error ? error.message : 'Une erreur est survenue.');
    }
  };

  if (!currentSong) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
          <Ionicons name="chevron-down" size={25} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.emptyContent}>
          <Ionicons name="musical-notes-outline" size={52} color={colors.text.tertiary} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>Rien en lecture</Text>
          <Text style={[styles.emptyMessage, { color: colors.text.secondary }]}>Choisissez un morceau dans votre bibliothèque.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Fermer le lecteur"
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Ionicons name="chevron-down" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerLabel}>
          <Text style={[styles.overline, { color: colors.text.tertiary }]}>LECTURE EN COURS</Text>
          <Text style={[styles.headerTitle, { color: colors.text.primary }]} numberOfLines={1}>Bibliothèque</Text>
        </View>
        <View style={styles.headerButton} />
      </View>

      <View style={[styles.artwork, { backgroundColor: colors.brand.secondary }]}>
        {currentSong.coverArt ? (
          <Image source={{ uri: currentSong.coverArt }} style={styles.artworkImage} />
        ) : (
          <>
            <View style={[styles.artworkOrb, { backgroundColor: colors.brand.primary }]} />
            <Ionicons name="musical-notes" size={82} color="#FFFFFF" />
          </>
        )}
        {isAudioLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        )}
      </View>

      <View style={styles.metadata}>
        <View style={styles.songCopy}>
          <Text style={[styles.songTitle, { color: colors.text.primary }]} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={[styles.artist, { color: colors.text.secondary }]} numberOfLines={1}>{currentSong.artist}</Text>
          {currentSong.album !== 'Album inconnu' && (
            <Text style={[styles.album, { color: colors.text.tertiary }]} numberOfLines={1}>{currentSong.album}</Text>
          )}
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={currentSong.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          onPress={handleFavorite}
          style={styles.favoriteButton}
        >
          <Ionicons
            name={currentSong.isFavorite ? 'heart' : 'heart-outline'}
            size={25}
            color={currentSong.isFavorite ? colors.error : colors.text.secondary}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => setMemoryVisible(true)}
        style={[styles.memoryButton, { backgroundColor: colors.surface.default }]}
      >
        <Ionicons name="sparkles-outline" size={17} color={colors.brand.primary} />
        <Text style={[styles.memoryButtonText, { color: colors.brand.primary }]}>Ajouter un souvenir</Text>
      </TouchableOpacity>

      {error && (
        <View style={[styles.playbackError, { backgroundColor: colors.error + '18' }]}>
          <Ionicons name="alert-circle-outline" size={19} color={colors.error} />
          <Text accessibilityRole="alert" style={[styles.playbackErrorText, { color: colors.error }]}>
            {error}
          </Text>
          <TouchableOpacity accessibilityRole="button" onPress={handlePlayback}>
            <Text style={[styles.retryText, { color: colors.error }]}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.timeline}>
        <View
          accessibilityRole="adjustable"
          accessibilityLabel="Position dans le morceau"
          accessibilityValue={{ min: 0, max: duration, now: currentTime }}
          onLayout={(event) => setProgressWidth(event.nativeEvent.layout.width)}
          onTouchEnd={(event) => handleSeek(event.nativeEvent.locationX)}
          style={[styles.track, { backgroundColor: colors.border.default }]}
        >
          <View style={[styles.progress, { backgroundColor: colors.brand.primary, width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.timeLabels}>
          <Text style={[styles.timeText, { color: colors.text.tertiary }]}>{formatTime(currentTime)}</Text>
          <Text style={[styles.timeText, { color: colors.text.tertiary }]}>-{formatTime(Math.max(0, duration - currentTime))}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Morceau précédent"
          onPress={() => handleSkip('previous')}
          disabled={songs.length < 2}
          style={styles.skipButton}
        >
          <Ionicons name="play-skip-back" size={29} color={colors.text.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Mettre en pause' : 'Lire'}
          onPress={handlePlayback}
          style={[styles.playButton, { backgroundColor: colors.brand.primary }]}
        >
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Morceau suivant"
          onPress={() => handleSkip('next')}
          disabled={songs.length < 2}
          style={styles.skipButton}
        >
          <Ionicons name="play-skip-forward" size={29} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Ionicons name="headset-outline" size={18} color={colors.text.tertiary} />
        <Text style={[styles.footerText, { color: colors.text.tertiary }]}>Lecture locale · privée</Text>
      </View>

      <Modal
        animationType="slide"
        transparent
        visible={memoryVisible}
        onRequestClose={() => setMemoryVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            accessibilityLabel="Fermer"
            onPress={() => setMemoryVisible(false)}
            style={styles.modalBackdrop}
          />
          <View style={[styles.memorySheet, { backgroundColor: colors.surface.elevated }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border.default }]} />
            <Text style={[styles.sheetTitle, { color: colors.text.primary }]}>Un souvenir à garder</Text>
            <Text style={[styles.sheetSubtitle, { color: colors.text.secondary }]} numberOfLines={1}>
              {currentSong.title} · {currentSong.artist}
            </Text>
            <TextInput
              accessibilityLabel="Votre souvenir"
              multiline
              maxLength={500}
              onChangeText={setMemoryNote}
              placeholder="À quoi vous fait penser ce morceau ?"
              placeholderTextColor={colors.text.tertiary}
              style={[styles.memoryInput, { backgroundColor: colors.surface.default, color: colors.text.primary }]}
              textAlignVertical="top"
              value={memoryNote}
            />
            <Text style={[styles.moodLabel, { color: colors.text.secondary }]}>Humeur</Text>
            <View style={styles.moods}>
              {moods.map((mood) => {
                const selected = mood === memoryMood;
                return (
                  <TouchableOpacity
                    key={mood}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setMemoryMood(mood)}
                    style={[
                      styles.moodChip,
                      { backgroundColor: selected ? colors.brand.primary : colors.surface.default },
                    ]}
                  >
                    <Text style={{ color: selected ? '#FFFFFF' : colors.text.secondary, fontSize: 13, fontWeight: '600' }}>
                      {mood}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => void handleSaveMemory()}
              style={[styles.saveMemoryButton, { backgroundColor: colors.brand.primary }]}
            >
              <Text style={styles.saveMemoryText}>Enregistrer le souvenir</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, marginBottom: 18 },
  headerButton: { width: 44, height: 44, justifyContent: 'center' },
  headerLabel: { alignItems: 'center', flex: 1 },
  overline: { fontSize: 10, fontWeight: '700', letterSpacing: 1.1, marginBottom: 4 },
  headerTitle: { fontSize: 13, fontWeight: '600' },
  artwork: { aspectRatio: 1, width: '100%', maxWidth: 350, alignSelf: 'center', borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 12, marginBottom: 30 },
  artworkImage: { ...StyleSheet.absoluteFill, resizeMode: 'cover' },
  artworkOrb: { position: 'absolute', width: '80%', height: '80%', borderRadius: 200, opacity: 0.62, transform: [{ translateX: 42 }, { translateY: 48 }] },
  loadingOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.16)', alignItems: 'center', justifyContent: 'center' },
  metadata: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  songCopy: { flex: 1, marginRight: 16 },
  songTitle: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4, marginBottom: 6 },
  artist: { fontSize: 16 },
  album: { fontSize: 13, marginTop: 4 },
  favoriteButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  timeline: { marginBottom: 28 },
  track: { height: 5, borderRadius: 3, overflow: 'hidden' },
  progress: { height: '100%', borderRadius: 3 },
  timeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
  timeText: { fontSize: 12, fontVariant: ['tabular-nums'] },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34 },
  skipButton: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  playButton: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 'auto', paddingVertical: 20 },
  footerText: { fontSize: 12 },
  memoryButton: { minHeight: 40, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, borderRadius: 13, marginBottom: 22 },
  memoryButtonText: { fontSize: 13, fontWeight: '600' },
  playbackError: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 11, borderRadius: 12, marginBottom: 16 },
  playbackErrorText: { flex: 1, fontSize: 12, lineHeight: 17 },
  retryText: { fontSize: 12, fontWeight: '700' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  memorySheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 30 },
  sheetHandle: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 21, fontWeight: '700', marginBottom: 5 },
  sheetSubtitle: { fontSize: 14, marginBottom: 18 },
  memoryInput: { minHeight: 110, borderRadius: 14, padding: 14, fontSize: 15, lineHeight: 22 },
  moodLabel: { fontSize: 13, fontWeight: '600', marginTop: 18, marginBottom: 10 },
  moods: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodChip: { minHeight: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13 },
  saveMemoryButton: { minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  saveMemoryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  emptyContainer: { flex: 1, paddingHorizontal: 24 },
  closeButton: { width: 44, height: 44, justifyContent: 'center' },
  emptyContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 70 },
  emptyTitle: { fontSize: 21, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  emptyMessage: { fontSize: 15, textAlign: 'center' },
});
