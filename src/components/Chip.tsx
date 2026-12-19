import React from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../design-system/ThemeProvider';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  onRemove?: () => void;
  testID?: string;
  accessibilityLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  onRemove,
  testID,
  accessibilityLabel,
}) => {
  const colors = useThemeColors();

  const chipStyle = [
    styles.chip,
    {
      backgroundColor: selected ? colors.brand.primary : colors.surface.selected,
      borderColor: selected ? colors.brand.primary : colors.border.default,
    },
  ];

  const textStyle = [
    styles.text,
    {
      color: selected ? colors.text.primary : colors.text.primary,
    },
  ];

  return (
    <TouchableOpacity
      testID={testID}
      accessibilityLabel={accessibilityLabel || label}
      accessibilityRole={selected ? 'checkbox' : 'button'}
      accessibilityState={{ selected }}
      style={chipStyle}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={textStyle}>{label}</Text>
      {onRemove && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
          hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
        >
          <Ionicons name="close" size={14} color={colors.text.secondary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 8,
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
  },
  removeButton: {
    marginLeft: 8,
    padding: 2,
  },
});
