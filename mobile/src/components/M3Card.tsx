import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { SurfaceCard, SurfaceCardVariant } from './SurfaceCard';

export function M3Card({
  children,
  style,
  variant = 'elevated',
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: SurfaceCardVariant;
  onPress?: () => void;
}) {
  return (
    <SurfaceCard variant={variant} style={style} onPress={onPress}>
      {children}
    </SurfaceCard>
  );
}
