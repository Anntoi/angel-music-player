import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { BottomTabBar, createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../design-system/ThemeProvider';
import { LibraryNavigator } from './LibraryNavigator';
import { SessionsNavigator } from './SessionsNavigator';
import { MemoriesNavigator } from './MemoriesNavigator';
import { FavoritesNavigator } from './FavoritesNavigator';
import { SettingsNavigator } from './SettingsNavigator';
import { NowPlayingScreen } from '../features/player/NowPlayingScreen';
import { MainTabParamList } from './types';
import { MiniPlayer } from '../components/MiniPlayer';
import { useMusic } from '../state/MusicProvider';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator();

const MusicTabBar = (props: BottomTabBarProps) => {
  const colors = useThemeColors();
  const { currentSong, currentTime, duration, isPlaying, togglePlayback } = useMusic();

  return (
    <View style={{ backgroundColor: colors.background.primary }}>
      {currentSong && (
        <MiniPlayer
          title={currentSong.title}
          artist={currentSong.artist}
          coverArt={currentSong.coverArt ?? undefined}
          isPlaying={isPlaying}
          progress={duration > 0 ? currentTime / duration : 0}
          onPress={() => props.navigation.getParent()?.navigate('NowPlaying' as never)}
          onPlayPause={() => {
            void togglePlayback().catch((error: unknown) =>
              Alert.alert('Lecture impossible', error instanceof Error ? error.message : 'Le fichier ne peut pas être lu.'),
            );
          }}
        />
      )}
      <BottomTabBar {...props} />
    </View>
  );
};

const TabNavigator = () => {
  const colors = useThemeColors();

  return (
    <Tab.Navigator
      tabBar={(props) => <MusicTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface.elevated,
          borderTopColor: colors.border.default,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.brand.primary,
        tabBarInactiveTintColor: colors.text.tertiary,
      }}
    >
      <Tab.Screen
        name="Library"
        component={LibraryNavigator}
        options={{
          tabBarLabel: 'Bibliothèque',
          tabBarIcon: ({ color }) => (
            <Ionicons name="library" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Sessions"
        component={SessionsNavigator}
        options={{
          tabBarLabel: 'Sessions',
          tabBarIcon: ({ color }) => (
            <Ionicons name="musical-notes" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Memories"
        component={MemoriesNavigator}
        options={{
          tabBarLabel: 'Souvenirs',
          tabBarIcon: ({ color }) => (
            <Ionicons name="heart" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesNavigator}
        options={{
          tabBarLabel: 'Favoris',
          tabBarIcon: ({ color }) => (
            <Ionicons name="star" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarLabel: 'Réglages',
          tabBarIcon: ({ color }) => (
            <Ionicons name="settings" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen
        name="NowPlaying"
        component={NowPlayingScreen}
      />
    </Stack.Navigator>
  );
};
