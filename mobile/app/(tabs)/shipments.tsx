import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppTopBar } from '../../src/components/AppTopBar';
import { ScreenShell } from '../../src/components/ScreenShell';
import { ShipmentDetailSheet } from '../../src/components/ShipmentDetailSheet';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { ExporterShipmentView } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type FilterTab = 'ALL' | 'ACTION' | 'IN_TRANSIT' | 'CUSTOMS' | 'DELIVERED';

export default function ShipmentsScreen() {
  const router = useRouter();
  const { colors, statusPalette, fonts } = useM3Theme();
  const { shipments } = useExporterStore();
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ExporterShipmentView | null>(null);

  const counts = useMemo(
    () => ({
      ALL: shipments.length,
      ACTION: shipments.filter((s) => s.documents.some((d) => d.status === 'Required')).length,
      IN_TRANSIT: shipments.filter((s) => s.state === 'IN_TRANSIT').length,
      CUSTOMS: shipments.filter(
        (s) =>
          s.state === 'CUSTOMS_REVIEW' ||
          s.state === 'HS_FLAGGED' ||
          s.state === 'CUSTOMS_CLEARED'
      ).length,
      DELIVERED: shipments.filter((s) => s.state === 'DELIVERED_PAID_OUT').length,
    }),
    [shipments]
  );

  const filters: { key: FilterTab; label: string; count: number }[] = [
    { key: 'ALL', label: 'All', count: counts.ALL },
    { key: 'ACTION', label: 'Action Needed', count: counts.ACTION },
    { key: 'IN_TRANSIT', label: 'In Transit', count: counts.IN_TRANSIT },
    { key: 'CUSTOMS', label: 'Customs', count: counts.CUSTOMS },
    { key: 'DELIVERED', label: 'Delivered', count: counts.DELIVERED },
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = shipments.filter((s) => {
      const matchTab =
        filter === 'ALL'
          ? true
          : filter === 'ACTION'
          ? s.documents.some((d) => d.status === 'Required')
          : filter === 'IN_TRANSIT'
          ? s.state === 'IN_TRANSIT'
          : filter === 'CUSTOMS'
          ? s.state === 'CUSTOMS_REVIEW' ||
            s.state === 'HS_FLAGGED' ||
            s.state === 'CUSTOMS_CLEARED'
          : s.state === 'DELIVERED_PAID_OUT';
      if (!matchTab) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.commodity.toLowerCase().includes(q) ||
        s.corridor.toLowerCase().includes(q)
      );
    });

    // Exception-first pinning
    return [...filtered].sort((a, b) => {
      const aHasExc = a.documents.some((d) => d.status === 'Required') ? 1 : 0;
      const bHasExc = b.documents.some((d) => d.status === 'Required') ? 1 : 0;
      return bHasExc - aHasExc;
    });
  }, [shipments, filter, query]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="EXPORTER"
        title="My Shipments"
        subtitle={`${shipments.length} export orders`}
      />

      <ScreenShell>
        {/* Search Input */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.onSurfaceVariant} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search ID, commodity, or corridor…"
            placeholderTextColor={colors.onSurfaceVariant}
            style={[
              styles.searchInput,
              { color: colors.onSurface, fontFamily: fonts.sansRegular },
            ]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button">
              <Ionicons name="close-circle" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : null}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                accessibilityRole="button"
                style={[
                  styles.chip,
                  webStyle({ cursor: 'pointer' }),
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceContainerLowest,
                    borderColor: active ? colors.primary : colors.outlineVariant,
                  },
                ]}
              >
                <Text
                  style={[
                    M3Typography.labelMedium,
                    {
                      color: active ? colors.onPrimary : colors.onSurface,
                      fontFamily: fonts.sansSemiBold,
                    },
                  ]}
                >
                  {f.label}
                </Text>
                <View
                  style={[
                    styles.chipCount,
                    {
                      backgroundColor: active
                        ? 'rgba(255,255,255,0.22)'
                        : colors.surfaceContainer,
                    },
                  ]}
                >
                  <Text
                    style={[
                      { fontSize: 10, color: active ? colors.onPrimary : colors.onSurfaceVariant, fontFamily: fonts.monoSemiBold },
                      M3Typography.tabularNums,
                    ]}
                  >
                    {f.count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Shipment Cards */}
        {visible.length === 0 ? (
          <SurfaceCard variant="tonal" padding={24} style={{ alignItems: 'center' }}>
            <Ionicons name="cube-outline" size={32} color={colors.onSurfaceVariant} />
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
              No matching shipments
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
              Try clearing your search or selecting another status filter.
            </Text>
          </SurfaceCard>
        ) : (
          visible.map((item) => {
            const missingDoc = item.documents.find((d) => d.status === 'Required');
            const warnPal = statusPalette.customsPending;
            const progressColor =
              item.state === 'DELIVERED_PAID_OUT'
                ? LatitudeTokens.statusDot.delivered
                : missingDoc
                ? LatitudeTokens.statusDot.customsPending
                : LatitudeTokens.statusDot.inTransit;

            return (
              <SurfaceCard
                key={item.id}
                variant="elevated"
                padding={16}
                gap={10}
                onPress={() => setSelected(item)}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Text
                      style={[
                        M3Typography.titleMedium,
                        M3Typography.tabularNums,
                        { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
                      ]}
                    >
                      {item.id}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}
                    >
                      {item.commodity}
                    </Text>
                  </View>
                  <StatusPill state={item.state} />
                </View>

                <View
                  style={[
                    styles.corridorPill,
                    { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
                  ]}
                >
                  <Ionicons name="boat-outline" size={14} color={colors.secondary} />
                  <Text
                    style={[
                      M3Typography.labelMedium,
                      { color: colors.onSurface, fontFamily: fonts.sansSemiBold, flex: 1 },
                    ]}
                  >
                    {item.corridor}
                  </Text>
                  <Text
                    style={[
                      M3Typography.labelSmall,
                      M3Typography.tabularNums,
                      { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    {item.etaLabel}
                  </Text>
                </View>

                {/* Animated linear route progress */}
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceContainerHighest }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${item.progressPct}%`, backgroundColor: progressColor },
                    ]}
                  />
                </View>

                {missingDoc ? (
                  <Pressable
                    onPress={() => router.push('/documents')}
                    style={[
                      styles.inlineAlert,
                      webStyle({ cursor: 'pointer' }),
                      {
                        backgroundColor: warnPal.bg,
                        borderColor: warnPal.border,
                      },
                    ]}
                  >
                    <Ionicons name="warning" size={15} color={warnPal.fg} />
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        { color: warnPal.fg, fontFamily: fonts.sansSemiBold, flex: 1 },
                      ]}
                    >
                      Missing: {missingDoc.name.replace('Certificate of Origin (Form D)', 'Form D Cert')}
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: warnPal.fg, fontFamily: fonts.sansBold }]}>
                      Upload →
                    </Text>
                  </Pressable>
                ) : null}

                <View style={styles.metaRow}>
                  <View style={styles.pillGroup}>
                    <View style={[styles.metaChip, { backgroundColor: colors.surfaceContainer }]}>
                      <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}>
                        {item.declaredCbm.toFixed(2)} CBM
                      </Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: colors.surfaceContainer }]}>
                      <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}>
                        {item.weightKg} kg
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      M3Typography.titleSmall,
                      M3Typography.tabularNums,
                      { color: colors.primary, fontFamily: fonts.monoSemiBold },
                    ]}
                  >
                    MYR {item.quoteTotalMYR.toFixed(2)}
                  </Text>
                </View>
              </SurfaceCard>
            );
          })
        )}
      </ScreenShell>

      <ShipmentDetailSheet
        shipment={selected}
        visible={selected !== null}
        onClose={() => setSelected(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchBox: {
    minHeight: 46,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipCount: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: M3Shape.cornerFull,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  corridorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
  },
  progressTrack: {
    height: 6,
    borderRadius: M3Shape.cornerFull,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: M3Shape.cornerFull,
  },
  inlineAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pillGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  metaChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerSmall,
  },
});
