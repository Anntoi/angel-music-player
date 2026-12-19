import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../design-system/ThemeProvider';
import { ProgressBar } from './ProgressBar';

interface MiniPlayerProps {
  title: string;
  artist: string;
  coverArt?: string;
  isPlaying: boolean;
  progress: number;
  onPress: () => void;
  onPlayPause: () => void;
  onQueuePress?: () => void;
  testID?: string;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  title,
  artist,
  coverArt,
  isPlaying,
  progress,
  onPress,
  onPlayPause,
  onQueuePress,
  testID,
}) => {
  const colors = useThemeColors();

  return (
    <View
      testID={testID}
      style={[styles.container, { backgroundColor: colors.surface.elevated }]}
    >
      <View style={styles.content}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Lecture en cours : ${title}, ${artist}`}
          style={styles.trackButton}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {coverArt ? (
            <Image source={{ uri: coverArt }} style={styles.cover} />
          ) : (
            <View style={[styles.cover, styles.placeholderCover, { backgroundColor: colors.surface.selected }]}>
              <Ionicons name="musical-note-outline" size={20} color={colors.text.secondary} />
            </View>
          )}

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

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Mettre en pause' : 'Lire'}
          style={styles.playButton}
          onPress={onPlayPause}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color={colors.text.primary}
          />
        </TouchableOpacity>

        {onQueuePress && (
          <TouchableOpacity
            style={styles.queueButton}
            onPress={onQueuePress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="list" size={22} color={colors.text.secondary} />
          </TouchableOpacity>
        )}
      </View>

      <ProgressBar progress={progress} height={2} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 64,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  trackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: 6,
    marginRight: 12,
  },
  placeholderCover: {
    backgroundColor: '#303747',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
  },
  playButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  queueButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
