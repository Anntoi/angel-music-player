import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MemoriesStackParamList } from './types';
import { MemoriesHomeScreen } from '../features/memories/MemoriesHomeScreen';

const Stack = createNativeStackNavigator<MemoriesStackParamList>();

// Placeholder screen
const MemoryDetails = () => null;

export const MemoriesNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="MemoriesHome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MemoriesHome" component={MemoriesHomeScreen} />
      <Stack.Screen name="MemoryDetails" component={MemoryDetails} />
    </Stack.Navigator>
  );
};
