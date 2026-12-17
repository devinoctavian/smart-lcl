import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { M3Shape } from '../theme/tokens';

export function AyuAvatar({ size = 40 }: { size?: number }) {
  const { colors } = useM3Theme();
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: M3Shape.cornerFull,
          backgroundColor: colors.secondaryContainer,
          borderColor: colors.secondary,
        },
      ]}
    >
      <Ionicons name="sparkles" size={Math.round(size * 0.5)} color={colors.onSecondaryContainer} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
