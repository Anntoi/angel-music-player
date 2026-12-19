import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FavoritesStackParamList } from './types';
import { FavoritesHomeScreen } from '../features/favorites/FavoritesHomeScreen';

const Stack = createNativeStackNavigator<FavoritesStackParamList>();

export const FavoritesNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="FavoritesHome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="FavoritesHome" component={FavoritesHomeScreen} />
    </Stack.Navigator>
  );
};
