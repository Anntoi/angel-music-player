import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LibraryStackParamList } from './types';
import { LibraryHomeScreen } from '../features/library/LibraryHomeScreen';
import { ListeningHistoryScreen } from '../features/library/ListeningHistoryScreen';
import { PlaylistsScreen } from '../features/library/PlaylistsScreen';

const Stack = createNativeStackNavigator<LibraryStackParamList>();

// Placeholder screens
const AllSongs = () => null;
const Albums = () => null;
const Artists = () => null;
const SongDetails = () => null;

export const LibraryNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="LibraryHome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="LibraryHome" component={LibraryHomeScreen} />
      <Stack.Screen name="AllSongs" component={AllSongs} />
      <Stack.Screen name="Albums" component={Albums} />
      <Stack.Screen name="Artists" component={Artists} />
      <Stack.Screen name="Playlists" component={PlaylistsScreen} />
      <Stack.Screen name="ListeningHistory" component={ListeningHistoryScreen} />
      <Stack.Screen name="SongDetails" component={SongDetails} />
    </Stack.Navigator>
  );
};
