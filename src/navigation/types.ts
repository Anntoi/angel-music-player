export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type LibraryStackParamList = {
  LibraryHome: undefined;
  AllSongs: undefined;
  Albums: undefined;
  Artists: undefined;
  Playlists: undefined;
  ListeningHistory: undefined;
  SongDetails: { songId: string };
};

export type SessionsStackParamList = {
  SessionsHome: undefined;
  SessionBuilder: undefined;
  SessionPreview: { sessionId: string };
};

export type MemoriesStackParamList = {
  MemoriesHome: undefined;
  MemoryDetails: { memoryId: string };
};

export type FavoritesStackParamList = {
  FavoritesHome: undefined;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
};

export type MainTabParamList = {
  Library: undefined;
  Sessions: undefined;
  Memories: undefined;
  Favorites: undefined;
  Settings: undefined;
};

export type RootNavigationProp = any;
export type LibraryNavigationProp = any;
export type SessionsNavigationProp = any;
export type MemoriesNavigationProp = any;
export type FavoritesNavigationProp = any;
export type SettingsNavigationProp = any;
