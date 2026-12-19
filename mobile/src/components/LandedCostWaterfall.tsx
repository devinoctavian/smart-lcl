import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { M3Shape, M3Typography } from '../theme/tokens';

/**
 * RBAC-Hardened Buyer Landed Cost Waterfall.
 * Accepts ONLY buyer-facing landed cost fields — zero exporter margin, unit rate, or commission props.
 */
export interface LandedCostWaterfallProps {
  freightMYR: number;
  importDutyMYR: number;
  sstMYR: number;
  totalMYR: number;
  tariffLabel?: string;
  paid?: boolean;
}

export function LandedCostWaterfall({
  freightMYR,
  importDutyMYR,
  sstMYR,
  totalMYR,
  tariffLabel = 'Import Duty',
  paid = false,
}: LandedCostWaterfallProps) {
  const { colors, statusPalette, fonts } = useM3Theme();
  const safeTotal = Math.max(0.01, totalMYR);
  const freightPct = Math.round((freightMYR / safeTotal) * 1000) / 10;
  const dutyPct = Math.round((importDutyMYR / safeTotal) * 1000) / 10;
  const sstPct = Math.max(0, Math.round((100 - freightPct - dutyPct) * 10) / 10);

  const items = [
    { label: 'Ocean LCL Freight', amount: freightMYR, pct: freightPct, color: '#0D2B4E' },
    { label: tariffLabel, amount: importDutyMYR, pct: dutyPct, color: '#00B4DF' },
    { label: 'Malaysia SST (10%)', amount: sstMYR, pct: sstPct, color: '#F59E0B' },
  ];

  const paidPal = paid ? statusPalette.delivered : statusPalette.dutyDue;

  return (
    <View style={styles.root}>
      {/* Horizontal proportional stacked waterfall bar */}
      <View style={[styles.stackBar, { backgroundColor: colors.surfaceContainerHighest }]}>
        {items.map((item) =>
          item.amount > 0 ? (
            <View
              key={item.label}
              style={{
                flexGrow: Math.max(4, item.pct),
                height: '100%',
                backgroundColor: item.color,
              }}
            />
          ) : null
        )}
      </View>

      {/* Itemized tabular ledger */}
      <View style={styles.rows}>
        {items.map((item) => (
          <View key={item.label} style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.swatch, { backgroundColor: item.color }]} />
              <Text
                style={[
                  M3Typography.bodyMedium,
                  { color: colors.onSurface, fontFamily: fonts.sansMedium },
                ]}
              >
                {item.label}
              </Text>
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
                ]}
              >
                {item.pct.toFixed(1)}%
              </Text>
            </View>
            <Text
              style={[
                M3Typography.bodyMedium,
                M3Typography.tabularNums,
                { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
              ]}
            >
              MYR {item.amount.toFixed(2)}
            </Text>
          </View>
        ))}

        <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />

        <View style={styles.totalRow}>
          <View style={styles.totalLeft}>
            <Text
              style={[
                M3Typography.titleSmall,
                { color: colors.onSurface, fontFamily: fonts.displayBold },
              ]}
            >
              Total Landed Cost
            </Text>
            <View
              style={[
                styles.statusChip,
                { backgroundColor: paidPal.bg, borderColor: paidPal.border },
              ]}
            >
              <Text
                style={[
                  { fontSize: 10, color: paidPal.fg, fontFamily: fonts.sansBold },
                ]}
              >
                {paid ? 'Duties Paid' : 'Duty & SST Due'}
              </Text>
            </View>
          </View>
          <Text
            style={[
              M3Typography.titleLarge,
              M3Typography.tabularNums,
              { color: colors.primary, fontFamily: fonts.monoSemiBold },
            ]}
          >
            MYR {totalMYR.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  stackBar: {
    height: 12,
    borderRadius: M3Shape.cornerFull,
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  rows: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  totalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
});
