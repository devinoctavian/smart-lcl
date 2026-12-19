import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography, StatusTokenKey } from '../theme/tokens';
import { SurfaceCard } from './SurfaceCard';
import { Sparkline } from './charts';

export interface MetricTileProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: StatusTokenKey;
  subtitle?: string;
  sparklineData?: number[];
  sparklineColor?: string;
  mono?: boolean;
}

export function MetricTile({
  label,
  value,
  delta,
  deltaTone = 'cleared',
  subtitle,
  sparklineData,
  sparklineColor,
  mono = false,
}: MetricTileProps) {
  const { colors, statusPalette, fonts } = useM3Theme();
  const deltaPalette = statusPalette[deltaTone];
  const resolvedSparkColor = sparklineColor ?? LatitudeTokens.statusDot[deltaTone];

  return (
    <SurfaceCard variant="elevated" padding={14} gap={8} style={styles.tile}>
      <View style={styles.topRow}>
        <Text
          numberOfLines={1}
          style={[
            M3Typography.labelSmall,
            {
              color: colors.onSurfaceVariant,
              fontFamily: fonts.sansSemiBold,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
              flex: 1,
            },
          ]}
        >
          {label}
        </Text>
        {delta ? (
          <View
            style={[
              styles.deltaPill,
              {
                backgroundColor: deltaPalette.bg,
                borderColor: deltaPalette.border,
              },
            ]}
          >
            <Text
              style={[
                { fontSize: 10, color: deltaPalette.fg, fontFamily: fonts.sansSemiBold },
                M3Typography.tabularNums,
              ]}
            >
              {delta}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.bottomRow}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text
            numberOfLines={1}
            style={[
              M3Typography.headlineSmall,
              M3Typography.tabularNums,
              {
                color: colors.onSurface,
                fontFamily: mono ? fonts.monoSemiBold : fonts.displayBold,
              },
            ]}
          >
            {value}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[
                M3Typography.bodySmall,
                { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {sparklineData && sparklineData.length >= 2 ? (
          <Sparkline data={sparklineData} color={resolvedSparkColor} width={76} height={30} />
        ) : null}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 160,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deltaPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
});
