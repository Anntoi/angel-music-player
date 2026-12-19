import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../design-system/ThemeProvider';

interface AlbumCardProps {
  title: string;
  artist: string;
  coverArt?: string;
  onPress: () => void;
  style?: ViewStyle;
  testID?: string;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({
  title,
  artist,
  coverArt,
  onPress,
  style,
  testID,
}) => {
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      testID={testID}
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.coverContainer}>
        {coverArt ? (
          <Image source={{ uri: coverArt }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.placeholderCover]}>
            <Ionicons name="musical-note-outline" size={32} color="#B6BBC8" />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text
          style={[styles.title, { color: colors.text.primary }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text
          style={[styles.artist, { color: colors.text.secondary }]}
          numberOfLines={1}
        >
          {artist}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 144,
    marginRight: 16,
  },
  coverContainer: {
    marginBottom: 8,
  },
  cover: {
    width: 144,
    height: 144,
    borderRadius: 16,
  },
  placeholderCover: {
    backgroundColor: '#303747',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  artist: {
    fontSize: 13,
  },
});
