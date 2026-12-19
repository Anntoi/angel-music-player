import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { ThemeProvider, useThemeContext } from './src/design-system/ThemeProvider';
import { MusicProvider } from './src/state/MusicProvider';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SQLiteProvider databaseName="angel-music.db" onInit={initializeDatabase}>
      <ThemeProvider initialDark={false}>
        <MusicProvider>
          <RootNavigator />
          <ThemedStatusBar />
        </MusicProvider>
      </ThemeProvider>
    </SQLiteProvider>
  );
}

function ThemedStatusBar() {
  const { theme } = useThemeContext();
  return <StatusBar style={theme.isDark ? 'light' : 'dark'} />;
}

async function initializeDatabase(database: import('expo-sqlite').SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT NOT NULL,
      uri TEXT NOT NULL UNIQUE,
      addedAt INTEGER NOT NULL,
      isFavorite INTEGER NOT NULL DEFAULT 0,
      coverArt TEXT
    );
    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY NOT NULL,
      songId TEXT NOT NULL,
      note TEXT NOT NULL,
      mood TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS playlists (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS playlist_songs (
      playlistId TEXT NOT NULL,
      songId TEXT NOT NULL,
      position INTEGER NOT NULL,
      addedAt INTEGER NOT NULL,
      PRIMARY KEY (playlistId, songId),
      FOREIGN KEY (playlistId) REFERENCES playlists(id) ON DELETE CASCADE,
      FOREIGN KEY (songId) REFERENCES songs(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS playback_history (
      id TEXT PRIMARY KEY NOT NULL,
      songId TEXT NOT NULL,
      playedAt INTEGER NOT NULL,
      FOREIGN KEY (songId) REFERENCES songs(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_playlist_songs_playlist_position
      ON playlist_songs (playlistId, position);
    CREATE INDEX IF NOT EXISTS idx_playlist_songs_song_id
      ON playlist_songs (songId);
    CREATE INDEX IF NOT EXISTS idx_playback_history_song_played_at
      ON playback_history (songId, playedAt DESC);
    CREATE INDEX IF NOT EXISTS idx_playback_history_played_at
      ON playback_history (playedAt DESC);
  `);
  const songColumns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(songs)');
  if (!songColumns.some((column) => column.name === 'coverArt')) {
    await database.execAsync('ALTER TABLE songs ADD COLUMN coverArt TEXT');
  }
}
