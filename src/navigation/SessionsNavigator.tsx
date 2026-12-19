import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SessionsStackParamList } from './types';
import { SessionsHomeScreen } from '../features/sessions/SessionsHomeScreen';

const Stack = createNativeStackNavigator<SessionsStackParamList>();

// Placeholder screens
const SessionBuilder = () => null;
const SessionPreview = () => null;

export const SessionsNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="SessionsHome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="SessionsHome" component={SessionsHomeScreen} />
      <Stack.Screen name="SessionBuilder" component={SessionBuilder} />
      <Stack.Screen name="SessionPreview" component={SessionPreview} />
    </Stack.Navigator>
  );
};
