import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';
import { HorizontalBarRow } from './charts';

export interface BayLotItem {
  id: string;
  baySlot: string;
  commodity: string;
  cbm: number;
  weightKg: number;
  hasMismatch: boolean;
  held?: boolean;
  sealed?: boolean;
}

export function ContainerBayVisualizer({
  containerCode,
  lots,
  capacityCbm = 28,
  maxWeightKg = 21700,
  selectedLotId,
  onSelectLot,
}: {
  containerCode: string;
  lots: BayLotItem[];
  capacityCbm?: number;
  maxWeightKg?: number;
  selectedLotId?: string;
  onSelectLot?: (id: string) => void;
}) {
  const { mode, colors, statusPalette, fonts } = useM3Theme();
  const activeLots = lots.filter((l) => !l.held);
  const usedCbm = activeLots.reduce((sum, l) => sum + l.cbm, 0);
  const usedKg = activeLots.reduce((sum, l) => sum + l.weightKg, 0);
  const fillPct = Math.round((usedCbm / capacityCbm) * 100);
  const weightPct = Math.round((usedKg / maxWeightKg) * 100);

  const fillColor =
    fillPct >= 91
      ? LatitudeTokens.containerFill.nearFull
      : fillPct >= 60
      ? LatitudeTokens.containerFill.optimal
      : LatitudeTokens.containerFill.low;

  const fillLabel =
    fillPct >= 91 ? 'Ready to Seal' : fillPct >= 60 ? 'Optimal Fill' : 'Needs Consolidation';

  return (
    <View style={styles.root}>
      {/* Header summary */}
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 1 }}>
          <Text
            style={[
              M3Typography.labelSmall,
              {
                color: colors.onSurfaceVariant,
                fontFamily: fonts.sansSemiBold,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              },
            ]}
          >
            20GP ISO Container Load Plan
          </Text>
          <Text
            style={[
              M3Typography.titleSmall,
              M3Typography.tabularNums,
              { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
            ]}
          >
            {containerCode}
          </Text>
        </View>
        <View
          style={[
            styles.tierBadge,
            {
              backgroundColor: mode === 'dark' ? `${fillColor}22` : `${fillColor}28`,
              borderColor: fillColor,
            },
          ]}
        >
          <Text
            style={[
              M3Typography.labelSmall,
              M3Typography.tabularNums,
              { color: mode === 'dark' ? fillColor : colors.onSurface, fontFamily: fonts.sansBold },
            ]}
          >
            {fillPct}% · {fillLabel}
          </Text>
        </View>
      </View>

      {/* Container physical bay frame */}
      <View
        style={[
          styles.frame,
          {
            backgroundColor: mode === 'dark' ? '#0C1624' : '#F4F7FB',
            borderColor: colors.outline,
          },
        ]}
      >
        <View style={styles.corrugationHead}>
          <Text
            style={[
              { fontSize: 10, color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
            ]}
          >
            FRONT WALL
          </Text>
          <Text
            style={[
              { fontSize: 10, color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
            ]}
          >
            DOOR / SEAL END →
          </Text>
        </View>

        <View style={styles.bayGrid}>
          {activeLots.map((lot) => {
            const sharePct = Math.max(18, Math.round((lot.cbm / capacityCbm) * 100));
            const isSelected = lot.id === selectedLotId;
            const pal = lot.hasMismatch
              ? statusPalette.mismatchAlert
              : lot.sealed
              ? statusPalette.sealedLoaded
              : statusPalette.atCfs;
            const dot = lot.hasMismatch
              ? LatitudeTokens.statusDot.mismatchAlert
              : lot.sealed
              ? LatitudeTokens.statusDot.sealedLoaded
              : LatitudeTokens.statusDot.atCfs;

            return (
              <Pressable
                key={lot.id}
                onPress={() => onSelectLot?.(lot.id)}
                accessibilityRole="button"
                accessibilityLabel={`Bay ${lot.baySlot} ${lot.id}`}
                style={({ pressed }) => [
                  styles.bayBlock,
                  webStyle({ cursor: 'pointer' }),
                  {
                    flexGrow: sharePct,
                    minWidth: 96,
                    backgroundColor: pal.bg,
                    borderColor: isSelected ? colors.primary : pal.border,
                    borderWidth: isSelected ? 2 : 1,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={styles.bayTop}>
                  <View style={[styles.bayDot, { backgroundColor: dot }]} />
                  <Text
                    numberOfLines={1}
                    style={[
                      { fontSize: 10, color: pal.fg, fontFamily: fonts.monoSemiBold },
                    ]}
                  >
                    {lot.baySlot}
                  </Text>
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    M3Typography.labelMedium,
                    M3Typography.tabularNums,
                    { color: pal.fg, fontFamily: fonts.monoSemiBold },
                  ]}
                >
                  {lot.id.replace('SLC-2026-', '#')}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[
                    { fontSize: 10, color: pal.fg, opacity: 0.88, fontFamily: fonts.sansMedium },
                  ]}
                >
                  {lot.cbm.toFixed(2)} CBM
                </Text>
              </Pressable>
            );
          })}

          {usedCbm < capacityCbm ? (
            <View
              style={[
                styles.emptyBay,
                {
                  flexGrow: Math.max(12, Math.round(((capacityCbm - usedCbm) / capacityCbm) * 100)),
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
                ]}
              >
                +{(capacityCbm - usedCbm).toFixed(2)} CBM Free
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Dual volume & weight gauges */}
      <View style={styles.meters}>
        <HorizontalBarRow
          label="Volume Utilization"
          valueText={`${usedCbm.toFixed(2)} / ${capacityCbm.toFixed(2)} CBM`}
          pct={fillPct}
          color={fillColor}
          targetPct={91}
        />
        <HorizontalBarRow
          label="Payload Weight"
          valueText={`${usedKg.toLocaleString('en-US')} / ${maxWeightKg.toLocaleString('en-US')} kg`}
          pct={Math.max(4, weightPct)}
          color={colors.primary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  tierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  frame: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 10,
    gap: 8,
  },
  corrugationHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bayBlock: {
    minHeight: 62,
    borderRadius: M3Shape.cornerSmall,
    padding: 8,
    justifyContent: 'space-between',
    gap: 2,
  },
  bayTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bayDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  emptyBay: {
    minHeight: 62,
    minWidth: 92,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  meters: {
    gap: 10,
  },
});
