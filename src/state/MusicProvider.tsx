import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import { readAudioMetadata } from '../services/audioMetadata';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverArt: string | null;
  uri: string;
  addedAt: number;
  isFavorite: boolean;
}

export interface MusicMemory {
  id: string;
  songId: string;
  songTitle: string;
  songArtist: string;
  note: string;
  mood: string;
  createdAt: number;
}

export interface ListeningHistoryEntry {
  id: string;
  songId: string;
  title: string;
  artist: string;
  coverArt: string | null;
  playedAt: number;
}

export interface MostPlayedSong extends Song {
  playCount: number;
}

export interface ListeningSession {
  intention: string;
  durationMinutes: number;
  endsAt: number;
}

interface MusicContextValue {
  songs: Song[];
  memories: MusicMemory[];
  listeningHistory: ListeningHistoryEntry[];
  mostPlayedSongs: MostPlayedSong[];
  activeSession: ListeningSession | null;
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isAudioLoading: boolean;
  isLoading: boolean;
  error: string | null;
  importSongs: () => Promise<void>;
  playSong: (song: Song) => Promise<void>;
  togglePlayback: () => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
  toggleFavorite: (song: Song) => Promise<void>;
  removeSong: (song: Song) => Promise<void>;
  addMemory: (song: Song, note: string, mood: string) => Promise<void>;
  removeMemory: (memoryId: string) => Promise<void>;
  startSession: (intention: string, durationMinutes: number) => Promise<void>;
  endSession: () => Promise<void>;
  clearError: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);
const AUDIO_EXTENSIONS = /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|aif|aiff)$/i;

export const MusicProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const database = useSQLiteContext();
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [songs, setSongs] = useState<Song[]>([]);
  const [memories, setMemories] = useState<MusicMemory[]>([]);
  const [listeningHistory, setListeningHistory] = useState<ListeningHistoryEntry[]>([]);
  const [mostPlayedSongs, setMostPlayedSongs] = useState<MostPlayedSong[]>([]);
  const [queue, setQueue] = useState<Song[]>([]);
  const [activeSession, setActiveSession] = useState<ListeningSession | null>(null);
  const [currentSongId, setCurrentSongId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const handledFinish = useRef(false);
  const configuredSongId = useRef<string | null>(null);
  const reportedAudioError = useRef<string | null>(null);

  const currentSong = songs.find((song) => song.id === currentSongId) ?? null;

  const loadPlaybackData = useCallback(async () => {
    const recentHistory = await database.getAllAsync<ListeningHistoryEntry>(
      `SELECT playback_history.id, playback_history.songId, songs.title, songs.artist,
        songs.coverArt, playback_history.playedAt
      FROM playback_history
      INNER JOIN songs ON songs.id = playback_history.songId
      ORDER BY playback_history.playedAt DESC
      LIMIT 50`,
    );
    const popularRows = await database.getAllAsync<
      Omit<MostPlayedSong, 'isFavorite'> & { isFavorite: number }
    >(
      `SELECT songs.id, songs.title, songs.artist, songs.album, songs.coverArt, songs.uri,
        songs.addedAt, songs.isFavorite, COUNT(playback_history.id) AS playCount
      FROM songs
      INNER JOIN playback_history ON playback_history.songId = songs.id
      GROUP BY songs.id
      ORDER BY playCount DESC, MAX(playback_history.playedAt) DESC
      LIMIT 5`,
    );
    return {
      listeningHistory: recentHistory,
      mostPlayedSongs: popularRows.map((song) => ({
        ...song,
        isFavorite: song.isFavorite === 1,
      })),
    };
  }, [database]);

  useEffect(() => {
    let active = true;

    const loadLibrary = async () => {
      try {
        const rows = await database.getAllAsync<Omit<Song, 'isFavorite'> & { isFavorite: number }>(
          'SELECT id, title, artist, album, coverArt, uri, addedAt, isFavorite FROM songs ORDER BY addedAt DESC',
        );
        const savedPlayback = await database.getFirstAsync<{ value: string }>(
          "SELECT value FROM app_state WHERE key = 'currentSongId'",
        );
        const savedMemories = await database.getAllAsync<MusicMemory>(
          `SELECT memories.id, memories.songId, songs.title AS songTitle,
            songs.artist AS songArtist, memories.note, memories.mood, memories.createdAt
          FROM memories INNER JOIN songs ON songs.id = memories.songId
          ORDER BY memories.createdAt DESC`,
        );
        const playbackData = await loadPlaybackData();
        const savedSession = await database.getFirstAsync<{ value: string }>(
          "SELECT value FROM app_state WHERE key = 'activeSession'",
        );
        let restoredSession: ListeningSession | null = null;
        if (savedSession) {
          try {
            const parsedSession: unknown = JSON.parse(savedSession.value);
            if (isListeningSession(parsedSession) && parsedSession.endsAt > Date.now()) {
              restoredSession = parsedSession;
            } else {
              await database.runAsync("DELETE FROM app_state WHERE key = 'activeSession'");
            }
          } catch {
            await database.runAsync("DELETE FROM app_state WHERE key = 'activeSession'");
          }
        }

        if (active) {
          setSongs(rows.map((song) => ({ ...song, isFavorite: song.isFavorite === 1 })));
          setMemories(savedMemories);
          setListeningHistory(playbackData.listeningHistory);
          setMostPlayedSongs(playbackData.mostPlayedSongs);
          setActiveSession(restoredSession);
          if (restoredSession) setQueue(shuffleSongs(rows.map((song) => ({ ...song, isFavorite: song.isFavorite === 1 }))));
          setCurrentSongId(savedPlayback?.value ?? null);
        }
      } catch (loadError) {
        if (active) {
          setError(`Impossible de charger la bibliothèque : ${getErrorMessage(loadError)}`);
          console.error('[AngelMusicPlayer] Failed to load local library', {
            error: getErrorMessage(loadError),
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadLibrary();
    return () => {
      active = false;
    };
  }, [database, loadPlaybackData]);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch((audioError: unknown) => {
      setError(`Impossible de configurer la lecture audio : ${getErrorMessage(audioError)}`);
      console.error('[AngelMusicPlayer] Failed to configure audio session', {
        error: getErrorMessage(audioError),
      });
    });
  }, []);

  useEffect(() => {
    if (!status.error) {
      reportedAudioError.current = null;
      return;
    }
    const errorKey = `${currentSongId ?? 'no-track'}:${status.error}`;
    if (reportedAudioError.current === errorKey) return;

    reportedAudioError.current = errorKey;
    console.error('[AngelMusicPlayer] Audio playback error', {
      error: status.error,
      track: currentSong?.title ?? currentSongId,
      playbackState: status.playbackState,
      timeControlStatus: status.timeControlStatus,
      reasonForWaitingToPlay: status.reasonForWaitingToPlay,
      isLoaded: status.isLoaded,
    });
  }, [
    currentSong?.title,
    currentSongId,
    status.error,
    status.isLoaded,
    status.playbackState,
    status.reasonForWaitingToPlay,
    status.timeControlStatus,
  ]);

  useEffect(() => {
    if (!currentSong) return;
    if (configuredSongId.current === currentSong.id) return;

    configuredSongId.current = currentSong.id;
    player.replace(currentSong.uri);
    player.setActiveForLockScreen(true, {
      title: currentSong.title,
      artist: currentSong.artist,
      albumTitle: currentSong.album,
    });
  }, [
    currentSong,
    currentSong?.album,
    currentSong?.artist,
    currentSong?.id,
    currentSong?.title,
    currentSong?.uri,
    player,
  ]);

  const playSong = useCallback(async (song: Song) => {
    handledFinish.current = false;
    const audioFile = new File(song.uri);
    if (!audioFile.exists) {
      const missingFileError = new Error(`Le fichier audio "${song.title}" est introuvable sur cet appareil.`);
      setError(missingFileError.message);
      console.error('[AngelMusicPlayer] Audio source missing', {
        song: song.title,
      });
      throw missingFileError;
    }

    const previousSongId = currentSongId;
    setError(null);
    try {
      await database.runAsync(
        "INSERT OR REPLACE INTO app_state (key, value) VALUES ('currentSongId', ?)",
        song.id,
      );
    } catch (databaseError) {
      const message = `Impossible de mémoriser le morceau "${song.title}" : ${getErrorMessage(databaseError)}`;
      setError(message);
      console.error('[AngelMusicPlayer] Failed to persist current track', {
        error: getErrorMessage(databaseError),
        song: song.title,
      });
      throw new Error(message, { cause: databaseError });
    }
    try {
      if (configuredSongId.current !== song.id) {
        player.replace(song.uri);
        player.setActiveForLockScreen(true, {
          title: song.title,
          artist: song.artist,
          albumTitle: song.album,
        });
        configuredSongId.current = song.id;
      }
      player.play();
      setCurrentSongId(song.id);
      try {
        await database.runAsync(
          'INSERT INTO playback_history (id, songId, playedAt) VALUES (?, ?, ?)',
          `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          song.id,
          Date.now(),
        );
        const playbackData = await loadPlaybackData();
        setListeningHistory(playbackData.listeningHistory);
        setMostPlayedSongs(playbackData.mostPlayedSongs);
      } catch (historyError) {
        const message = `La lecture a démarré, mais l’historique n’a pas pu être enregistré : ${getErrorMessage(historyError)}`;
        setError(message);
        console.error('[AngelMusicPlayer] Failed to record playback history', {
          error: getErrorMessage(historyError),
          song: song.title,
        });
      }
    } catch (playError) {
      configuredSongId.current = null;
      const message = `Impossible de lire "${song.title}" : ${getErrorMessage(playError)}`;
      setError(message);
      try {
        if (previousSongId) {
          await database.runAsync(
            "INSERT OR REPLACE INTO app_state (key, value) VALUES ('currentSongId', ?)",
            previousSongId,
          );
        } else {
          await database.runAsync("DELETE FROM app_state WHERE key = 'currentSongId'");
        }
      } catch (rollbackError) {
        console.error('[AngelMusicPlayer] Failed to restore previous playback state', {
          error: getErrorMessage(rollbackError),
        });
      }
      console.error('[AngelMusicPlayer] Failed to start track', {
        error: getErrorMessage(playError),
        song: song.title,
      });
      throw new Error(message, { cause: playError });
    }
  }, [currentSongId, database, loadPlaybackData, player]);

  const playFollowingSong = useCallback(async (direction: 1 | -1) => {
    const activeQueue = queue.length ? queue : songs;
    if (!activeQueue.length) return;
    const currentIndex = activeQueue.findIndex((song) => song.id === currentSongId);
    const nextIndex = currentIndex < 0
      ? 0
      : (currentIndex + direction + activeQueue.length) % activeQueue.length;
    await playSong(activeQueue[nextIndex]);
  }, [currentSongId, playSong, queue, songs]);

  useEffect(() => {
    if (!status.didJustFinish) {
      handledFinish.current = false;
      return;
    }
    if (handledFinish.current) return;
    handledFinish.current = true;
    void playFollowingSong(1).catch((playError: unknown) => {
      setError(`Impossible de lancer le morceau suivant : ${getErrorMessage(playError)}`);
    });
  }, [playFollowingSong, status.didJustFinish]);

  const importSongs = useCallback(async () => {
    setError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: 'audio/*',
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    const audioDirectory = new Directory(Paths.document, 'audio');
    audioDirectory.create({ idempotent: true, intermediates: true });

    for (const asset of result.assets) {
      if (!isSupportedAudio(asset.name, asset.mimeType)) {
        console.warn('[AngelMusicPlayer] Unsupported audio import', {
          fileName: asset.name,
          mimeType: asset.mimeType,
        });
        Alert.alert('Format non pris en charge', `${asset.name} n’est pas un fichier audio compatible.`);
        continue;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const extension = getAudioExtension(asset.name, asset.mimeType);
      const destination = new File(audioDirectory, `${id}${extension}`);
      try {
        await new File(asset.uri).copy(destination);
      } catch (copyError) {
        const message = `Impossible de copier "${asset.name}" dans la bibliothèque : ${getErrorMessage(copyError)}`;
        setError(message);
        console.error('[AngelMusicPlayer] Failed to copy imported audio', {
          error: getErrorMessage(copyError),
          fileName: asset.name,
          mimeType: asset.mimeType,
        });
        throw new Error(message, { cause: copyError });
      }

      const fileTitle = asset.name.replace(/\.[^.]+$/, '');
      const [artistFromName, titleFromName] = fileTitle.split(/\s+-\s+/, 2);
      const hasArtistPrefix = Boolean(titleFromName);
      let metadata: Awaited<ReturnType<typeof readAudioMetadata>> = {
        title: undefined,
        artist: undefined,
        album: undefined,
        cover: null,
      };
      try {
        metadata = await readAudioMetadata(destination, asset.mimeType);
      } catch (metadataError) {
        console.warn('[AngelMusicPlayer] Audio metadata could not be read; using filename fallback', {
          error: getErrorMessage(metadataError),
          fileName: asset.name,
        });
      }

      let coverArt: string | null = null;
      if (metadata.cover) {
        const imageExtension = getImageExtension(metadata.cover.format);
        if (imageExtension) {
          const artworkDirectory = new Directory(Paths.document, 'artwork');
          const artworkFile = new File(artworkDirectory, `${id}.${imageExtension}`);
          try {
            artworkDirectory.create({ idempotent: true, intermediates: true });
            artworkFile.create();
            await artworkFile.write(metadata.cover.data);
            coverArt = artworkFile.uri;
          } catch (artworkError) {
            try {
              if (artworkFile.exists) artworkFile.delete();
            } catch (cleanupError) {
              console.error('[AngelMusicPlayer] Failed to clean up an incomplete album artwork', {
                error: getErrorMessage(cleanupError),
                fileName: asset.name,
              });
            }
            console.warn('[AngelMusicPlayer] Embedded album artwork could not be saved', {
              error: getErrorMessage(artworkError),
              fileName: asset.name,
            });
          }
        }
      }

      const song: Song = {
        id,
        title: metadata.title || (hasArtistPrefix ? titleFromName : fileTitle),
        artist: metadata.artist || (hasArtistPrefix ? artistFromName : 'Artiste inconnu'),
        album: metadata.album || 'Album inconnu',
        coverArt,
        uri: destination.uri,
        addedAt: Date.now(),
        isFavorite: false,
      };

      try {
        await database.runAsync(
          'INSERT INTO songs (id, title, artist, album, coverArt, uri, addedAt, isFavorite) VALUES (?, ?, ?, ?, ?, ?, ?, 0)',
          song.id,
          song.title,
          song.artist,
          song.album,
          song.coverArt,
          song.uri,
          song.addedAt,
        );
        setSongs((existingSongs) => [song, ...existingSongs]);
      } catch (insertError) {
        try {
          if (destination.exists) destination.delete();
          if (song.coverArt) {
            const artworkFile = new File(song.coverArt);
            if (artworkFile.exists) artworkFile.delete();
          }
        } catch (cleanupError) {
          console.error('[AngelMusicPlayer] Failed to clean up an incomplete import', {
            error: getErrorMessage(cleanupError),
            fileName: asset.name,
          });
        }
        const message = `Impossible d’enregistrer "${asset.name}" dans la bibliothèque : ${getErrorMessage(insertError)}`;
        setError(message);
        console.error('[AngelMusicPlayer] Failed to save imported audio metadata', {
          error: getErrorMessage(insertError),
          fileName: asset.name,
        });
        throw new Error(message, { cause: insertError });
      }
    }
  }, [database]);

  const togglePlayback = useCallback(async () => {
    setError(null);
    if (status.playing) {
      player.pause();
      return;
    }
    if (currentSong) {
      player.play();
      return;
    }
    if (songs[0]) await playSong(songs[0]);
  }, [currentSong, playSong, player, songs, status.playing]);

  const toggleFavorite = useCallback(async (song: Song) => {
    const isFavorite = !song.isFavorite;
    await database.runAsync('UPDATE songs SET isFavorite = ? WHERE id = ?', isFavorite ? 1 : 0, song.id);
    setSongs((currentSongs) =>
      currentSongs.map((current) => current.id === song.id ? { ...current, isFavorite } : current),
    );
  }, [database]);

  const removeSong = useCallback(async (song: Song) => {
    const audioFile = new File(song.uri);
    const artworkFile = song.coverArt ? new File(song.coverArt) : null;
    await database.withTransactionAsync(async () => {
      await database.runAsync('DELETE FROM memories WHERE songId = ?', song.id);
      await database.runAsync('DELETE FROM songs WHERE id = ?', song.id);
      if (currentSongId === song.id) {
        await database.runAsync("DELETE FROM app_state WHERE key = 'currentSongId'");
      }
    });

    if (currentSongId === song.id) {
      player.pause();
      player.setActiveForLockScreen(false);
      setCurrentSongId(null);
      configuredSongId.current = null;
    }
    setSongs((currentSongs) => currentSongs.filter((current) => current.id !== song.id));
    setQueue((currentQueue) => currentQueue.filter((current) => current.id !== song.id));
    setMemories((currentMemories) => currentMemories.filter((memory) => memory.songId !== song.id));
    setListeningHistory((currentHistory) => currentHistory.filter((entry) => entry.songId !== song.id));
    setMostPlayedSongs((currentSongs) => currentSongs.filter((current) => current.id !== song.id));
    if (audioFile.exists) {
      try {
        audioFile.delete();
      } catch (fileDeleteError) {
        const message = `Le morceau a été supprimé, mais son fichier local n’a pas pu être effacé : ${getErrorMessage(fileDeleteError)}`;
        setError(message);
        console.error('[AngelMusicPlayer] Failed to remove local audio file', {
          error: getErrorMessage(fileDeleteError),
          song: song.title,
        });
        throw new Error(message, { cause: fileDeleteError });
      }
    }
    if (artworkFile?.exists) {
      try {
        artworkFile.delete();
      } catch (artworkDeleteError) {
        const message = `Le morceau a été supprimé, mais sa pochette locale n’a pas pu être effacée : ${getErrorMessage(artworkDeleteError)}`;
        setError(message);
        console.error('[AngelMusicPlayer] Failed to remove local album artwork', {
          error: getErrorMessage(artworkDeleteError),
          song: song.title,
        });
        throw new Error(message, { cause: artworkDeleteError });
      }
    }
  }, [currentSongId, database, player]);

  const addMemory = useCallback(async (song: Song, note: string, mood: string) => {
    const memory: MusicMemory = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      songId: song.id,
      songTitle: song.title,
      songArtist: song.artist,
      note: note.trim(),
      mood,
      createdAt: Date.now(),
    };
    await database.runAsync(
      'INSERT INTO memories (id, songId, note, mood, createdAt) VALUES (?, ?, ?, ?, ?)',
      memory.id,
      memory.songId,
      memory.note,
      memory.mood,
      memory.createdAt,
    );
    setMemories((currentMemories) => [memory, ...currentMemories]);
  }, [database]);

  const removeMemory = useCallback(async (memoryId: string) => {
    await database.runAsync('DELETE FROM memories WHERE id = ?', memoryId);
    setMemories((currentMemories) => currentMemories.filter((memory) => memory.id !== memoryId));
  }, [database]);

  const endSession = useCallback(async () => {
    await database.runAsync("DELETE FROM app_state WHERE key = 'activeSession'");
    player.pause();
    setActiveSession(null);
    setQueue([]);
  }, [database, player]);

  const startSession = useCallback(async (intention: string, durationMinutes: number) => {
    if (!songs.length) throw new Error('Importez des morceaux avant de démarrer une session.');
    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      throw new Error('La durée de la session doit être supérieure à zéro.');
    }
    const session: ListeningSession = {
      intention,
      durationMinutes,
      endsAt: Date.now() + durationMinutes * 60_000,
    };
    const shuffledQueue = shuffleSongs(songs);
    await database.runAsync(
      "INSERT OR REPLACE INTO app_state (key, value) VALUES ('activeSession', ?)",
      JSON.stringify(session),
    );
    try {
      await playSong(shuffledQueue[0]);
    } catch (playError) {
      await database.runAsync("DELETE FROM app_state WHERE key = 'activeSession'");
      throw playError;
    }
    setQueue(shuffledQueue);
    setActiveSession(session);
  }, [database, playSong, songs]);

  useEffect(() => {
    if (!activeSession) return;
    const timeout = setTimeout(() => {
      void endSession().catch((sessionError: unknown) => {
        setError(`Impossible de terminer la session : ${getErrorMessage(sessionError)}`);
      });
    }, Math.max(0, activeSession.endsAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [activeSession, endSession]);

  const value: MusicContextValue = {
    songs,
    memories,
    listeningHistory,
    mostPlayedSongs,
    activeSession,
    currentSong,
    isPlaying: status.playing,
    currentTime: status.currentTime,
    duration: status.duration,
    isAudioLoading: !status.error && (status.isBuffering || (!status.isLoaded && Boolean(currentSong))),
    isLoading,
    error: status.error ? `Erreur audio : ${status.error}` : error,
    importSongs,
    playSong,
    togglePlayback,
    playNext: () => playFollowingSong(1),
    playPrevious: () => playFollowingSong(-1),
    seekTo: (seconds) => player.seekTo(seconds),
    toggleFavorite,
    removeSong,
    addMemory,
    removeMemory,
    startSession,
    endSession,
    clearError: () => setError(null),
  };

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
};

export function useMusic(): MusicContextValue {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic doit être utilisé dans MusicProvider');
  return context;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue';
}

function shuffleSongs(songsToShuffle: Song[]): Song[] {
  const shuffled = [...songsToShuffle];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function isListeningSession(value: unknown): value is ListeningSession {
  if (!value || typeof value !== 'object') return false;
  const session = value as Partial<ListeningSession>;
  return (
    typeof session.intention === 'string' &&
    typeof session.durationMinutes === 'number' &&
    Number.isFinite(session.durationMinutes) &&
    typeof session.endsAt === 'number' &&
    Number.isFinite(session.endsAt)
  );
}

function isSupportedAudio(fileName: string, mimeType?: string): boolean {
  return AUDIO_EXTENSIONS.test(fileName) || getExtensionForMimeType(mimeType) !== null;
}

function getAudioExtension(fileName: string, mimeType?: string): string {
  const fileExtension = fileName.match(/\.[^.]+$/)?.[0]?.toLowerCase();
  if (fileExtension && AUDIO_EXTENSIONS.test(fileName)) return fileExtension;

  const mimeExtension = getExtensionForMimeType(mimeType);
  if (mimeExtension) return mimeExtension;

  const mimeSubtype = mimeType?.split('/')[1]?.split(';')[0]?.replace(/^x-/, '');
  if (mimeSubtype && AUDIO_EXTENSIONS.test(`file.${mimeSubtype}`)) return `.${mimeSubtype}`;
  return '.mp3';
}

function getExtensionForMimeType(mimeType?: string): string | null {
  switch (mimeType?.toLowerCase()) {
    case 'audio/mpeg':
    case 'audio/mp3':
    case 'audio/x-mpeg':
      return '.mp3';
    case 'audio/mp4':
    case 'audio/x-m4a':
    case 'audio/m4a':
      return '.m4a';
    case 'audio/aac':
    case 'audio/x-aac':
      return '.aac';
    case 'audio/wav':
    case 'audio/x-wav':
    case 'audio/wave':
      return '.wav';
    case 'audio/flac':
    case 'audio/x-flac':
      return '.flac';
    case 'audio/ogg':
    case 'application/ogg':
      return '.ogg';
    case 'audio/opus':
      return '.opus';
    case 'audio/aiff':
    case 'audio/x-aiff':
      return '.aiff';
    default:
      return null;
  }
}

function getImageExtension(format: string): string | null {
  switch (format.toLowerCase()) {
    case 'image/jpeg':
    case 'image/jpg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    default:
      return null;
  }
}
