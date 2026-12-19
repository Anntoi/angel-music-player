import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
  Dimensions,
} from 'react-native';
import { useThemeColors } from '../design-system/ThemeProvider';

interface ProgressBarProps {
  progress: number;
  onSeek?: (progress: number) => void;
  height?: number;
  testID?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  onSeek,
  height = 4,
  testID,
}) => {
  const colors = useThemeColors();
  const [barWidth, setBarWidth] = useState(Dimensions.get('window').width);

  const panResponder = useMemo(
    () => PanResponder.create({
      onStartShouldSetPanResponder: () => !!onSeek,
      onMoveShouldSetPanResponder: () => !!onSeek,
      onPanResponderMove: (evt) => {
        if (onSeek) {
          const newProgress = evt.nativeEvent.locationX / barWidth;
          onSeek(Math.max(0, Math.min(1, newProgress)));
        }
      },
      onPanResponderRelease: (evt) => {
        if (onSeek) {
          const newProgress = evt.nativeEvent.locationX / barWidth;
          onSeek(Math.max(0, Math.min(1, newProgress)));
        }
      },
    }),
    [barWidth, onSeek],
  );

  return (
    <View
      testID={testID}
      style={[styles.container, { height }]}
      onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      {...panResponder.panHandlers}
    >
      <View style={[styles.background, { backgroundColor: colors.border.default }]} />
      <View
        style={[
          styles.fill,
          {
            width: `${progress * 100}%`,
            backgroundColor: colors.brand.primary,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  fill: {
    height: '100%',
  },
});
