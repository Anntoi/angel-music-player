import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../design-system/ThemeProvider';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  testID?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  testID,
}) => {
  const colors = useThemeColors();

  return (
    <View testID={testID} style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: colors.surface.selected }]}>
        {icon || <Ionicons name="musical-notes-outline" size={40} color={colors.brand.primary} />}
      </View>
      <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
      {message && (
        <Text style={[styles.message, { color: colors.text.secondary }]}>{message}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 21,
  },
});
