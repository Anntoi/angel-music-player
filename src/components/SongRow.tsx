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

interface SongRowProps {
  title: string;
  artist: string;
  album?: string;
  rightLabel?: string;
  coverArt?: string;
  isPlaying?: boolean;
  onPress: () => void;
  onMenuPress?: () => void;
  style?: ViewStyle;
  testID?: string;
}

export const SongRow: React.FC<SongRowProps> = ({
  title,
  artist,
  album,
  rightLabel,
  coverArt,
  isPlaying = false,
  onPress,
  onMenuPress,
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
            <Ionicons name="musical-note-outline" size={24} color="#B6BBC8" />
          </View>
        )}
        {isPlaying && <View style={styles.playingIndicator} />}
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
        {album && (
          <Text
            style={[styles.album, { color: colors.text.tertiary }]}
            numberOfLines={1}
          >
            {album}
          </Text>
        )}
        {rightLabel && (
          <Text
            style={[styles.rightLabel, { color: colors.text.tertiary }]}
            numberOfLines={1}
          >
            {rightLabel}
          </Text>
        )}
      </View>

      {onMenuPress && (
        <TouchableOpacity
          style={styles.menuButton}
          onPress={onMenuPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  coverContainer: {
    marginRight: 12,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  placeholderCover: {
    backgroundColor: '#303747',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playingIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FF5576',
    borderRadius: 2,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  artist: {
    fontSize: 13,
  },
  album: {
    fontSize: 11,
    marginTop: 2,
  },
  rightLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  menuButton: {
    padding: 8,
  },
});
