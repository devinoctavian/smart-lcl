import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { RoleSwitcherButton } from '../../src/components/RoleSwitcherModal';
import { StatusBadge } from '../../src/components/StatusBadge';
import { detectSizeMismatch, round2 } from '../../src/domain/calculations';
import { useWarehouseStore } from '../../src/state/WarehouseStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

export default function WarehouseCfsTabletScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTabletLandscape = width >= 840;
  const { mode, colors, toggleTheme } = useM3Theme();

  const {
    lots,
    selectedLot,
    selectLot,
    container,
    loadedCbm,
    fillPct,
    fillTier,
    sealCheck,
    lastScannedLabel,
    simulateScan,
    updateMeasurement,
    flagMismatch,
    holdMismatchOutOfContainer,
    approveAndLoadLot,
    sealContainer,
  } = useWarehouseStore();

  const sortedLots = useMemo(() => {
    return [...lots].sort((a, b) => {
      const aAlert = a.state === 'SIZE_MISMATCH_ALERT' ? 1 : 0;
      const bAlert = b.state === 'SIZE_MISMATCH_ALERT' ? 1 : 0;
      return bAlert - aAlert;
    });
  }, [lots]);

  const assignedLots = useMemo(
    () => lots.filter((l) => l.containerLoadPlan.containerCode === container.code),
    [lots, container.code]
  );

  const activeMeasuredCbm = selectedLot.measuredCbm ?? selectedLot.declaredCbm;
  const mismatchInfo = detectSizeMismatch(selectedLot.declaredCbm, activeMeasuredCbm);
  const fillColor = LatitudeTokens.containerFill[fillTier];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      {/* Tablet Top App Bar */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.topTitleGroup}>
          <Pressable
            onPress={() => router.replace('/')}
            accessibilityRole="button"
            style={[styles.backBtn, { borderColor: colors.outlineVariant }]}
          >
            <Ionicons name="arrow-back" size={18} color={colors.onSurface} />
            <Text style={[M3Typography.labelMedium, { color: colors.onSurface }]}>
              Exporter
            </Text>
          </Pressable>
          <View style={styles.flex1}>
            <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
              CFS Batam | Receiving + loading
            </Text>
          </View>
        </View>

        <View style={styles.topActions}>
          <RoleSwitcherButton currentRole="WAREHOUSE" />
          <View
            style={[
              styles.rbacPill,
              { backgroundColor: colors.secondaryContainer },
            ]}
          >
            <Text style={[M3Typography.labelSmall, { color: colors.onSecondaryContainer }]}>
              Warehouse RBAC
            </Text>
          </View>
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel="Toggle color theme"
            style={styles.themeBtn}
          >
            <Ionicons
              name={mode === 'light' ? 'moon-outline' : 'sunny-outline'}
              size={20}
              color={colors.onSurface}
            />
            <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
              {mode === 'light' ? 'Dark' : 'Light'}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={isTabletLandscape ? styles.threePaneGrid : styles.singleColumn}>
          {/* PANE 1: Incoming Queue */}
          <View style={isTabletLandscape ? styles.paneCol : styles.fullWidth}>
            <M3Card>
              <View style={styles.paneHeader}>
                <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                  Incoming today ({lots.length})
                </Text>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                  CFS Queue
                </Text>
              </View>

              {sortedLots.map((lot) => {
                const isSelected = lot.id === selectedLot.id;
                const isHeld = lot.containerLoadPlan.containerCode !== container.code;
                return (
                  <Pressable
                    key={lot.id}
                    onPress={() => selectLot(lot.id)}
                    accessibilityRole="button"
                    style={[
                      styles.queueRow,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryContainer
                          : colors.surfaceContainerLow,
                        borderColor: isSelected ? colors.primary : colors.outlineVariant,
                      },
                    ]}
                  >
                    <View style={styles.queueRowTop}>
                      <Text
                        style={[
                          M3Typography.titleSmall,
                          M3Typography.tabularNums,
                          {
                            color: isSelected
                              ? colors.onPrimaryContainer
                              : colors.onSurface,
                          },
                        ]}
                      >
                        {lot.id}
                      </Text>
                      <StatusBadge state={lot.state} />
                    </View>
                    <Text
                      style={[
                        M3Typography.bodySmall,
                        {
                          color: isSelected
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {lot.commodity} · {(lot.measuredCbm ?? lot.declaredCbm).toFixed(2)} CBM
                      {isHeld ? ' · HELD' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </M3Card>
          </View>

          {/* PANE 2: Scan + Measure */}
          <View style={isTabletLandscape ? styles.paneCol : styles.fullWidth}>
            <M3Card>
              <View style={styles.paneHeader}>
                <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                  Scan + measure
                </Text>
                <Text
                  style={[
                    M3Typography.labelMedium,
                    M3Typography.tabularNums,
                    { color: colors.secondary },
                  ]}
                >
                  {selectedLot.id}
                </Text>
              </View>

              {/* Simulated Camera Viewfinder */}
              <View
                style={[
                  styles.scannerBox,
                  {
                    backgroundColor: colors.surfaceContainerLow,
                    borderColor: colors.outline,
                  },
                ]}
              >
                <Ionicons name="barcode-outline" size={32} color={colors.primary} />
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                  {lastScannedLabel === `LBL-${selectedLot.id}`
                    ? `Scanned ${lastScannedLabel} · Verified dock tag`
                    : 'Point camera at carton label'}
                </Text>
                <M3Button
                  label="Simulate Barcode Scan"
                  variant="tonal"
                  onPress={() => simulateScan(selectedLot.id)}
                />
              </View>

              {/* Declared vs Measured Metrics */}
              <View style={styles.compareBox}>
                <View style={styles.compareRow}>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Declared
                  </Text>
                  <Text
                    style={[
                      M3Typography.titleSmall,
                      M3Typography.tabularNums,
                      { color: colors.onSurface },
                    ]}
                  >
                    {selectedLot.declaredCbm.toFixed(2)} CBM / {selectedLot.weightKg} kg
                  </Text>
                </View>

                <View style={styles.compareRow}>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Measured CBM
                  </Text>
                  <View style={styles.stepperControls}>
                    <Pressable
                      onPress={() =>
                        updateMeasurement(
                          selectedLot.id,
                          Math.max(0.2, round2(activeMeasuredCbm - 0.1)),
                          selectedLot.weightKg
                        )
                      }
                      accessibilityRole="button"
                      style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                    >
                      <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                        -
                      </Text>
                    </Pressable>
                    <Text
                      style={[
                        M3Typography.titleSmall,
                        M3Typography.tabularNums,
                        { color: colors.onSurface },
                      ]}
                    >
                      {activeMeasuredCbm.toFixed(2)} CBM
                    </Text>
                    <Pressable
                      onPress={() =>
                        updateMeasurement(
                          selectedLot.id,
                          round2(activeMeasuredCbm + 0.1),
                          selectedLot.weightKg
                        )
                      }
                      accessibilityRole="button"
                      style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                    >
                      <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                        +
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* High-Contrast Mismatch Alert */}
              {mismatchInfo.hasMismatch && (
                <View
                  style={[
                    styles.mismatchBanner,
                    {
                      backgroundColor: LatitudeTokens.status.mismatchAlert.bg,
                      borderColor: LatitudeTokens.status.mismatchAlert.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="alert-circle"
                    size={20}
                    color={LatitudeTokens.status.mismatchAlert.fg}
                  />
                  <Text
                    style={[
                      M3Typography.titleSmall,
                      M3Typography.tabularNums,
                      { color: LatitudeTokens.status.mismatchAlert.fg, flex: 1 },
                    ]}
                  >
                    Mismatch {mismatchInfo.deltaCbm >= 0 ? '+' : ''}
                    {mismatchInfo.deltaCbm.toFixed(2)} CBM
                  </Text>
                </View>
              )}

              <View style={styles.actionStack}>
                <M3Button
                  label="Flag mismatch"
                  variant="outlined"
                  onPress={() => flagMismatch(selectedLot.id)}
                  disabled={container.sealed}
                />
                {mismatchInfo.hasMismatch || selectedLot.state === 'SIZE_MISMATCH_ALERT' ? (
                  <M3Button
                    label="Hold Mismatch Lot"
                    variant="tonal"
                    onPress={() => holdMismatchOutOfContainer(selectedLot.id)}
                    disabled={container.sealed}
                  />
                ) : (
                  <M3Button
                    label="Approve & Load"
                    variant="tonal"
                    onPress={() => approveAndLoadLot(selectedLot.id)}
                    disabled={container.sealed}
                  />
                )}
              </View>
            </M3Card>
          </View>

          {/* PANE 3: Load Plan 20GP */}
          <View style={isTabletLandscape ? styles.paneCol : styles.fullWidth}>
            <M3Card>
              <View style={styles.paneHeader}>
                <View>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                    Load plan 20GP
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    {container.code} · {container.corridor}
                  </Text>
                </View>
                {container.sealed && <StatusBadge state="LOADED_SEALED" />}
              </View>

              {/* Visual 20GP Bay Blocks */}
              <View
                style={[
                  styles.containerBox,
                  {
                    backgroundColor: colors.surfaceContainerLow,
                    borderColor: colors.outlineVariant,
                  },
                ]}
              >
                <View style={styles.bayRow}>
                  {assignedLots.map((lot) => {
                    const hasIssue =
                      lot.state === 'SIZE_MISMATCH_ALERT' ||
                      (lot.measuredCbm !== null &&
                        detectSizeMismatch(lot.declaredCbm, lot.measuredCbm).hasMismatch);
                    return (
                      <Pressable
                        key={lot.id}
                        onPress={() => selectLot(lot.id)}
                        style={[
                          styles.bayBlock,
                          {
                            flexGrow: Math.max(1, Math.round(lot.declaredCbm)),
                            backgroundColor: hasIssue
                              ? LatitudeTokens.status.mismatchAlert.bg
                              : container.sealed
                              ? LatitudeTokens.status.sealedLoaded.bg
                              : colors.primaryContainer,
                            borderColor: hasIssue
                              ? LatitudeTokens.status.mismatchAlert.border
                              : container.sealed
                              ? LatitudeTokens.status.sealedLoaded.border
                              : colors.primary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            M3Typography.labelSmall,
                            M3Typography.tabularNums,
                            {
                              color: hasIssue
                                ? LatitudeTokens.status.mismatchAlert.fg
                                : container.sealed
                                ? LatitudeTokens.status.sealedLoaded.fg
                                : colors.onPrimaryContainer,
                            },
                          ]}
                          numberOfLines={1}
                        >
                          {lot.id.slice(-4)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Fill Gauge */}
              <View style={[styles.fillTrack, { backgroundColor: colors.outlineVariant }]}>
                <View
                  style={[
                    styles.fillBar,
                    { width: `${fillPct}%`, backgroundColor: fillColor },
                  ]}
                />
              </View>

              <View style={styles.compareRow}>
                <Text
                  style={[
                    M3Typography.titleMedium,
                    M3Typography.tabularNums,
                    { color: colors.onSurface },
                  ]}
                >
                  {fillPct}% full
                </Text>
                <Text
                  style={[
                    M3Typography.bodySmall,
                    M3Typography.tabularNums,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {loadedCbm.toFixed(2)} / {container.capacityCbm.toFixed(2)} CBM
                </Text>
              </View>

              {!sealCheck.allowed && !container.sealed && (
                <View
                  style={[
                    styles.mismatchBanner,
                    {
                      backgroundColor: LatitudeTokens.status.customsPending.bg,
                      borderColor: LatitudeTokens.status.customsPending.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="lock-closed"
                    size={18}
                    color={LatitudeTokens.status.customsPending.fg}
                  />
                  <Text
                    style={[
                      M3Typography.bodySmall,
                      { color: LatitudeTokens.status.customsPending.fg, flex: 1 },
                    ]}
                  >
                    {sealCheck.reason}
                  </Text>
                </View>
              )}

              {container.sealed ? (
                <View
                  style={[
                    styles.mismatchBanner,
                    {
                      backgroundColor: LatitudeTokens.status.sealedLoaded.bg,
                      borderColor: LatitudeTokens.status.sealedLoaded.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={LatitudeTokens.status.sealedLoaded.fg}
                  />
                  <Text
                    style={[
                      M3Typography.bodySmall,
                      { color: LatitudeTokens.status.sealedLoaded.fg, flex: 1 },
                    ]}
                  >
                    Container sealed — live tracking started for every exporter.
                  </Text>
                </View>
              ) : (
                <M3Button
                  label="Seal + mark loaded"
                  onPress={sealContainer}
                  disabled={!sealCheck.allowed}
                />
              )}
            </M3Card>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    minHeight: 60,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  topTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 220,
  },
  backBtn: {
    minHeight: LatitudeTokens.density.minTouchTarget - 4,
    paddingHorizontal: 10,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rbacPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
  },
  themeBtn: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  scrollContent: {
    padding: 16,
  },
  threePaneGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  singleColumn: {
    gap: 14,
  },
  paneCol: {
    flex: 1,
    minWidth: 0,
  },
  fullWidth: {
    width: '100%',
  },
  paneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  queueRow: {
    minHeight: LatitudeTokens.density.comfortableRowHeight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    gap: 4,
  },
  queueRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  scannerBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  compareBox: {
    gap: 10,
  },
  compareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: LatitudeTokens.density.minTouchTarget,
    height: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mismatchBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  actionStack: {
    gap: 8,
  },
  containerBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 10,
  },
  bayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    minHeight: 68,
  },
  bayBlock: {
    minWidth: 44,
    minHeight: 48,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  fillTrack: {
    height: 10,
    borderRadius: M3Shape.cornerFull,
    overflow: 'hidden',
  },
  fillBar: {
    height: '100%',
    borderRadius: M3Shape.cornerFull,
  },
  flex1: {
    flex: 1,
  },
});
