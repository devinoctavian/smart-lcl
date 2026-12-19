import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppTopBar } from '../../src/components/AppTopBar';
import { BottomSheetModal } from '../../src/components/BottomSheetModal';
import { ContainerBayVisualizer } from '../../src/components/ContainerBayVisualizer';
import { ExceptionCallout } from '../../src/components/ExceptionCallout';
import { PremiumButton } from '../../src/components/PremiumButton';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { detectSizeMismatch, round2 } from '../../src/domain/calculations';
import { useWarehouseStore } from '../../src/state/WarehouseStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type QueueFilter = 'ALL' | 'MISMATCH' | 'READY' | 'HELD';

export default function WarehouseCfsTabletScreen() {
  const { width } = useWindowDimensions();
  const isTwoPane = width >= 960;
  const { colors, statusPalette, fonts } = useM3Theme();
  const { showToast } = useToast();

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

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QueueFilter>('ALL');
  const [mobileTab, setMobileTab] = useState<'queue' | 'inspect'>('inspect');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [sealOpen, setSealOpen] = useState(false);
  const [sealNumber, setSealNumber] = useState('SEAL-BTM-2026-884');
  const [doorPhotoChecked, setDoorPhotoChecked] = useState(true);

  const mismatchLotsCount = useMemo(
    () =>
      lots.filter(
        (l) =>
          l.state === 'SIZE_MISMATCH_ALERT' ||
          (l.measuredCbm !== null && detectSizeMismatch(l.declaredCbm, l.measuredCbm).hasMismatch)
      ).length,
    [lots]
  );

  const visibleLots = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = lots.filter((l) => {
      const hasMismatch =
        l.state === 'SIZE_MISMATCH_ALERT' ||
        (l.measuredCbm !== null && detectSizeMismatch(l.declaredCbm, l.measuredCbm).hasMismatch);
      const isHeld = l.containerLoadPlan.containerCode !== container.code;
      if (filter === 'MISMATCH' && !hasMismatch) return false;
      if (filter === 'HELD' && !isHeld) return false;
      if (filter === 'READY' && (hasMismatch || isHeld)) return false;
      if (!q) return true;
      return (
        l.id.toLowerCase().includes(q) ||
        l.commodity.toLowerCase().includes(q) ||
        l.containerLoadPlan.bayAssignment.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => {
      const aAlert = a.state === 'SIZE_MISMATCH_ALERT' ? 1 : 0;
      const bAlert = b.state === 'SIZE_MISMATCH_ALERT' ? 1 : 0;
      return bAlert - aAlert;
    });
  }, [lots, query, filter, container.code]);

  const bayLots = useMemo(
    () =>
      lots.map((lot) => ({
        id: lot.id,
        baySlot: lot.containerLoadPlan.bayAssignment,
        commodity: lot.commodity,
        cbm: lot.measuredCbm ?? lot.declaredCbm,
        weightKg: lot.weightKg,
        hasMismatch:
          lot.state === 'SIZE_MISMATCH_ALERT' ||
          (lot.measuredCbm !== null &&
            detectSizeMismatch(lot.declaredCbm, lot.measuredCbm).hasMismatch),
        held: lot.containerLoadPlan.containerCode !== container.code,
        sealed: container.sealed,
      })),
    [lots, container.code, container.sealed]
  );

  const activeMeasuredCbm = selectedLot.measuredCbm ?? selectedLot.declaredCbm;
  const mismatchInfo = detectSizeMismatch(selectedLot.declaredCbm, activeMeasuredCbm);
  const fillColor = LatitudeTokens.containerFill[fillTier];
  const isSelectedHeld = selectedLot.containerLoadPlan.containerCode !== container.code;

  const handleScanSelect = (id: string) => {
    simulateScan(id);
    setScannerOpen(false);
    setMobileTab('inspect');
    showToast({
      tone: 'success',
      title: `Scanned LBL-${id}`,
      description: 'Dock carton tag verified and loaded in workbench.',
    });
  };

  const handleConfirmSeal = () => {
    const ok = sealContainer(sealNumber.trim() || 'SEAL-BTM-2026-884');
    if (ok) {
      setSealOpen(false);
      showToast({
        tone: 'success',
        title: `Container Sealed · ${sealNumber.trim() || 'SEAL-BTM-2026-884'}`,
        description: `${container.code} locked for export departure.`,
      });
    }
  };

  const QueuePane = (
    <SurfaceCard variant="elevated" padding={14} gap={10} style={isTwoPane ? styles.queuePane : undefined}>
      <View style={styles.paneHead}>
        <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
          Incoming Queue ({lots.length})
        </Text>
        <StatusPill
          label={`${mismatchLotsCount} Alert`}
          tone={mismatchLotsCount > 0 ? 'mismatchAlert' : 'delivered'}
        />
      </View>

      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
        ]}
      >
        <Ionicons name="search-outline" size={16} color={colors.onSurfaceVariant} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search lot ID, commodity, bay…"
          placeholderTextColor={colors.onSurfaceVariant}
          style={[styles.searchInput, { color: colors.onSurface, fontFamily: fonts.sansRegular }]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {(
          [
            ['ALL', 'All'],
            ['MISMATCH', 'Mismatch'],
            ['READY', 'Ready'],
            ['HELD', 'Held'],
          ] as [QueueFilter, string][]
        ).map(([k, lbl]) => {
          const active = filter === k;
          return (
            <Pressable
              key={k}
              onPress={() => setFilter(k)}
              style={[
                styles.filterChip,
                webStyle({ cursor: 'pointer' }),
                {
                  backgroundColor: active ? colors.primary : colors.surfaceContainerLow,
                  borderColor: active ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelSmall,
                  {
                    color: active ? colors.onPrimary : colors.onSurfaceVariant,
                    fontFamily: fonts.sansSemiBold,
                  },
                ]}
              >
                {lbl}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 8 }}>
        {visibleLots.map((lot) => {
          const isSelected = lot.id === selectedLot.id;
          const isHeld = lot.containerLoadPlan.containerCode !== container.code;
          const hasMismatch =
            lot.state === 'SIZE_MISMATCH_ALERT' ||
            (lot.measuredCbm !== null &&
              detectSizeMismatch(lot.declaredCbm, lot.measuredCbm).hasMismatch);

          return (
            <Pressable
              key={lot.id}
              onPress={() => {
                selectLot(lot.id);
                setMobileTab('inspect');
              }}
              accessibilityRole="button"
              style={[
                styles.queueRow,
                webStyle({ cursor: 'pointer' }),
                {
                  backgroundColor: isSelected
                    ? colors.primaryContainer
                    : colors.surfaceContainerLow,
                  borderColor: isSelected ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              {hasMismatch ? (
                <View
                  style={[
                    styles.rowAccent,
                    { backgroundColor: LatitudeTokens.statusDot.mismatchAlert },
                  ]}
                />
              ) : null}
              <View style={styles.rowInner}>
                <View style={styles.rowTop}>
                  <Text
                    style={[
                      M3Typography.titleSmall,
                      M3Typography.tabularNums,
                      {
                        color: isSelected ? colors.onPrimaryContainer : colors.onSurface,
                        fontFamily: fonts.monoSemiBold,
                      },
                    ]}
                  >
                    {lot.id}
                  </Text>
                  <StatusPill state={lot.state} />
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    M3Typography.bodySmall,
                    {
                      color: isSelected ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                      fontFamily: fonts.sansMedium,
                    },
                  ]}
                >
                  {lot.commodity} · {lot.containerLoadPlan.bayAssignment}
                  {isHeld ? ' · HELD' : ''}
                </Text>
                <Text
                  style={[
                    M3Typography.labelSmall,
                    M3Typography.tabularNums,
                    {
                      color: isSelected ? colors.onPrimaryContainer : colors.onSurface,
                      fontFamily: fonts.monoMedium,
                    },
                  ]}
                >
                  Decl {lot.declaredCbm.toFixed(2)} → Meas {(lot.measuredCbm ?? lot.declaredCbm).toFixed(2)} CBM · {lot.weightKg} kg
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </SurfaceCard>
  );

  const WorkbenchPane = (
    <View style={{ flex: 1, minWidth: 0, gap: 14 }}>
      {/* Scan + Active Inspection Card */}
      <SurfaceCard variant="elevated" padding={16} gap={14}>
        <View style={styles.paneHead}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.5 }]}>
              ACTIVE LOT INSPECTION
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={[M3Typography.titleLarge, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                {selectedLot.id}
              </Text>
              <StatusPill state={selectedLot.state} size="md" />
            </View>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
              {selectedLot.commodity} · Assigned {selectedLot.containerLoadPlan.bayAssignment}
              {lastScannedLabel === `LBL-${selectedLot.id}` ? ' · Tag Verified ✓' : ''}
            </Text>
          </View>
          <PremiumButton
            label="Scan Label"
            icon="barcode-outline"
            variant="tonal"
            onPress={() => setScannerOpen(true)}
            disabled={container.sealed}
          />
        </View>

        {/* Side-by-Side Booked vs Measured Comparison */}
        <View style={width >= 640 ? styles.diffRow : styles.diffStack}>
          <View
            style={[
              styles.diffCard,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.5 }]}>
              EXPORTER DECLARED
            </Text>
            <Text style={[M3Typography.headlineSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
              {selectedLot.declaredCbm.toFixed(2)} CBM
            </Text>
            <Text style={[M3Typography.labelMedium, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
              {selectedLot.weightKg} kg gross
            </Text>
          </View>

          <View
            style={[
              styles.diffCard,
              {
                backgroundColor: mismatchInfo.hasMismatch
                  ? statusPalette.mismatchAlert.bg
                  : colors.surfaceContainerLow,
                borderColor: mismatchInfo.hasMismatch
                  ? statusPalette.mismatchAlert.border
                  : colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                M3Typography.labelSmall,
                {
                  color: mismatchInfo.hasMismatch
                    ? statusPalette.mismatchAlert.fg
                    : colors.secondary,
                  fontFamily: fonts.sansSemiBold,
                  letterSpacing: 0.5,
                },
              ]}
            >
              CFS MEASURED
            </Text>
            <View style={styles.measureStepper}>
              <Pressable
                disabled={container.sealed}
                onPress={() =>
                  updateMeasurement(
                    selectedLot.id,
                    Math.max(0.2, round2(activeMeasuredCbm - 0.1)),
                    selectedLot.weightKg
                  )
                }
                style={[styles.stepBtn, { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest }]}
              >
                <Ionicons name="remove" size={20} color={colors.onSurface} />
              </Pressable>
              <Text
                style={[
                  M3Typography.headlineSmall,
                  M3Typography.tabularNums,
                  {
                    color: mismatchInfo.hasMismatch
                      ? statusPalette.mismatchAlert.fg
                      : colors.onSurface,
                    fontFamily: fonts.monoSemiBold,
                  },
                ]}
              >
                {activeMeasuredCbm.toFixed(2)}
              </Text>
              <Pressable
                disabled={container.sealed}
                onPress={() =>
                  updateMeasurement(
                    selectedLot.id,
                    round2(activeMeasuredCbm + 0.1),
                    selectedLot.weightKg
                  )
                }
                style={[styles.stepBtn, { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLowest }]}
              >
                <Ionicons name="add" size={20} color={colors.onSurface} />
              </Pressable>
            </View>
            <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
              Tolerance ±0.05 CBM
            </Text>
          </View>
        </View>

        {mismatchInfo.hasMismatch ? (
          <ExceptionCallout
            severity="critical"
            title="Volume Mismatch Detected"
            metricBadge={`${mismatchInfo.deltaCbm >= 0 ? '+' : ''}${mismatchInfo.deltaCbm.toFixed(2)} CBM`}
            description="Exceeds the 0.05 CBM dock tolerance. Flag to notify the exporter or hold this lot out of the 20GP so loading can continue."
          />
        ) : null}

        {/* Ergonomic 60px Tablet Action Buttons */}
        <View style={width >= 640 ? styles.actionTriad : styles.actionStack}>
          <PremiumButton
            label="Flag & Notify"
            icon="alert-circle-outline"
            variant="danger"
            size="tablet"
            disabled={container.sealed}
            onPress={() => {
              flagMismatch(selectedLot.id);
              showToast({
                tone: 'warning',
                title: `Mismatch Flagged · ${selectedLot.id}`,
                description: 'Exporter notified with CFS dock measurement proof.',
              });
            }}
            style={width >= 640 ? { flex: 1 } : undefined}
          />
          {mismatchInfo.hasMismatch || selectedLot.state === 'SIZE_MISMATCH_ALERT' ? (
            <PremiumButton
              label={isSelectedHeld ? 'Held in Hold Bay' : 'Hold Out of 20GP'}
              icon="pause-circle-outline"
              variant="tonal"
              size="tablet"
              disabled={container.sealed || isSelectedHeld}
              onPress={() => {
                holdMismatchOutOfContainer(selectedLot.id);
                showToast({
                  tone: 'info',
                  title: `Moved to Hold Area`,
                  description: `${selectedLot.id} removed from ${container.code} load plan.`,
                });
              }}
              style={width >= 640 ? { flex: 1.2 } : undefined}
            />
          ) : null}
          <PremiumButton
            label="Approve & Load"
            icon="checkmark-circle-outline"
            variant="filled"
            size="tablet"
            disabled={container.sealed}
            onPress={() => {
              approveAndLoadLot(selectedLot.id);
              showToast({
                tone: 'success',
                title: `Lot Approved · ${selectedLot.id}`,
                description: `Ready for sealing in ${container.code}.`,
              });
            }}
            style={width >= 640 ? { flex: 1.2 } : undefined}
          />
        </View>
      </SurfaceCard>

      {/* Interactive 20GP Container Load Plan */}
      <SurfaceCard variant="elevated" padding={16} gap={14}>
        <ContainerBayVisualizer
          containerCode={container.code}
          lots={bayLots}
          capacityCbm={container.capacityCbm}
          selectedLotId={selectedLot.id}
          onSelectLot={(id) => selectLot(id)}
        />

        {!sealCheck.allowed && !container.sealed ? (
          <ExceptionCallout
            severity="warning"
            compact
            title="Sealing Blocked"
            description={sealCheck.reason ?? 'Resolve or hold mismatched lots before sealing.'}
          />
        ) : null}

        {container.sealed ? (
          <View
            style={[
              styles.sealedBanner,
              {
                backgroundColor: statusPalette.sealedLoaded.bg,
                borderColor: statusPalette.sealedLoaded.border,
              },
            ]}
          >
            <Ionicons name="lock-closed" size={20} color={statusPalette.sealedLoaded.fg} />
            <View style={{ flex: 1 }}>
              <Text style={[M3Typography.labelLarge, { color: statusPalette.sealedLoaded.fg, fontFamily: fonts.sansBold }]}>
                Container Sealed & Ready for Sailing
              </Text>
              <Text style={[M3Typography.bodySmall, { color: statusPalette.sealedLoaded.fg, fontFamily: fonts.monoMedium }]}>
                {container.sealedAt ?? 'Locked'} · Live tracking activated for all lots.
              </Text>
            </View>
          </View>
        ) : (
          <PremiumButton
            label="Seal Container & Mark Loaded"
            icon="lock-closed-outline"
            size="tablet"
            disabled={!sealCheck.allowed}
            onPress={() => setSealOpen(true)}
          />
        )}
      </SurfaceCard>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="WAREHOUSE"
        title="CFS Batam · Dock A"
        subtitle={`${lots.length} Incoming · ${mismatchLotsCount} Mismatch · ${loadedCbm.toFixed(2)} / ${container.capacityCbm.toFixed(2)} CBM`}
        showThemeToggle
        centerSlot={
          width >= 760 ? (
            <View
              style={[
                styles.fillPill,
                { backgroundColor: `${fillColor}24`, borderColor: fillColor },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
                ]}
              >
                {container.code} · {fillPct}%
              </Text>
            </View>
          ) : undefined
        }
      />

      {!isTwoPane ? (
        <View style={[styles.portraitTabs, { borderBottomColor: colors.outlineVariant, backgroundColor: colors.surface }]}>
          {(
            [
              ['queue', `Queue (${lots.length})`],
              ['inspect', `Inspect & 20GP (${fillPct}%)`],
            ] as const
          ).map(([k, lbl]) => {
            const active = mobileTab === k;
            return (
              <Pressable
                key={k}
                onPress={() => setMobileTab(k)}
                style={[
                  styles.portraitTabBtn,
                  webStyle({ cursor: 'pointer' }),
                  active ? { borderBottomColor: colors.primary, borderBottomWidth: 2.5 } : null,
                ]}
              >
                <Text
                  style={[
                    M3Typography.labelLarge,
                    {
                      color: active ? colors.primary : colors.onSurfaceVariant,
                      fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                    },
                  ]}
                >
                  {lbl}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isTwoPane ? (
          <View style={styles.cockpitRow}>
            {QueuePane}
            {WorkbenchPane}
          </View>
        ) : mobileTab === 'queue' ? (
          QueuePane
        ) : (
          WorkbenchPane
        )}
      </ScrollView>

      {/* Tactile Barcode Scanner Overlay */}
      <BottomSheetModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        title="Barcode Label Scanner"
        subtitle="Select a dock carton tag to load into inspection"
      >
        <View
          style={[
            styles.viewfinder,
            { backgroundColor: '#071322', borderColor: '#00D4FF' },
          ]}
        >
          <View style={styles.scanLine} />
          <Ionicons name="scan-outline" size={56} color="#00D4FF" />
          <Text style={[M3Typography.labelMedium, { color: '#9CEEFF', fontFamily: fonts.monoMedium }]}>
            ALIGN CARTON BARCODE INSIDE FRAME
          </Text>
        </View>

        <View style={{ gap: 8 }}>
          {lots.map((lot) => (
            <Pressable
              key={lot.id}
              onPress={() => handleScanSelect(lot.id)}
              style={[
                styles.scanLotBtn,
                webStyle({ cursor: 'pointer' }),
                { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
              ]}
            >
              <Ionicons name="barcode-outline" size={20} color={colors.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={[M3Typography.monoMedium, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                  LBL-{lot.id}
                </Text>
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                  {lot.commodity} · {lot.containerLoadPlan.bayAssignment}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
          ))}
        </View>
      </BottomSheetModal>

      {/* Seal Container Confirmation Sheet */}
      <BottomSheetModal
        visible={sealOpen}
        onClose={() => setSealOpen(false)}
        title="Confirm 20GP Container Seal"
        subtitle={`${container.code} · ${loadedCbm.toFixed(2)} CBM (${fillPct}% full)`}
        footer={
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <PremiumButton label="Cancel" variant="outlined" onPress={() => setSealOpen(false)} style={{ flex: 1 }} />
            <PremiumButton
              label="Confirm Seal & Lock"
              icon="lock-closed"
              disabled={!doorPhotoChecked || !sealNumber.trim()}
              onPress={handleConfirmSeal}
              style={{ flex: 1.6 }}
            />
          </View>
        }
      >
        <View style={{ gap: 6 }}>
          <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
            Bolt Seal Number
          </Text>
          <TextInput
            value={sealNumber}
            onChangeText={setSealNumber}
            style={[
              styles.sealInput,
              {
                color: colors.onSurface,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.surfaceContainerLow,
                fontFamily: fonts.monoSemiBold,
              },
            ]}
          />
        </View>

        <View
          style={[
            styles.photoCheckRow,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <Ionicons name="camera-outline" size={22} color={colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
              Door Seal Photo Verified
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
              IMG_20GP_SEAL_BTM.jpg
            </Text>
          </View>
          <Switch value={doorPhotoChecked} onValueChange={setDoorPhotoChecked} />
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  fillPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  portraitTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  portraitTabBtn: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  cockpitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  queuePane: {
    width: 340,
    flexShrink: 0,
  },
  paneHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  searchBox: {
    minHeight: 42,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  filterRow: {
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  queueRow: {
    minHeight: 62,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  rowAccent: {
    width: 4,
  },
  rowInner: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  diffRow: {
    flexDirection: 'row',
    gap: 12,
  },
  diffStack: {
    gap: 10,
  },
  diffCard: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  measureStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTriad: {
    flexDirection: 'row',
    gap: 10,
  },
  actionStack: {
    gap: 8,
  },
  sealedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  viewfinder: {
    height: 168,
    borderRadius: M3Shape.cornerCard,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 2,
    backgroundColor: '#00D4FF',
    opacity: 0.75,
  },
  scanLotBtn: {
    minHeight: 54,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sealInput: {
    minHeight: 48,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  photoCheckRow: {
    minHeight: 60,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
