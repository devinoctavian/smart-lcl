import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StatusBadge } from '../../src/components/StatusBadge';
import { ExporterShipmentView } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type FilterTab = 'ALL' | 'IN_TRANSIT' | 'CUSTOMS_REVIEW' | 'BOOKED_PAID' | 'DELIVERED_PAID_OUT';

const FILTERS: { key: FilterTab; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'IN_TRANSIT', label: 'In Transit' },
  { key: 'CUSTOMS_REVIEW', label: 'Customs' },
  { key: 'BOOKED_PAID', label: 'Pending Docs' },
  { key: 'DELIVERED_PAID_OUT', label: 'Delivered' },
];

export default function ShipmentsScreen() {
  const { colors } = useM3Theme();
  const { shipments } = useExporterStore();
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [selected, setSelected] = useState<ExporterShipmentView | null>(null);

  const visible = useMemo(() => {
    const filtered =
      filter === 'ALL' ? shipments : shipments.filter((s) => s.state === filter);
    // Flexport Latitude: pin shipments with required/missing docs or mismatch alerts to top
    return [...filtered].sort((a, b) => {
      const aHasExc = a.documents.some((d) => d.status === 'Required') ? 1 : 0;
      const bHasExc = b.documents.some((d) => d.status === 'Required') ? 1 : 0;
      return bHasExc - aHasExc;
    });
  }, [shipments, filter]);

  return (
    <ScreenShell>
      {/* Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="button"
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceContainerLowest,
                  borderColor: active ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelMedium,
                  { color: active ? colors.onPrimary : colors.onSurfaceVariant },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Shipment List (strictly RBAC-filtered for Rina) */}
      {visible.map((item) => {
        const missingDoc = item.documents.find((d) => d.status === 'Required');
        return (
          <Pressable
            key={item.id}
            onPress={() => setSelected(item)}
            accessibilityRole="button"
          >
            <M3Card>
              <View style={styles.rowBetween}>
                <View style={styles.flex1}>
                  <Text
                    style={[
                      M3Typography.titleMedium,
                      M3Typography.tabularNums,
                      { color: colors.onSurface },
                    ]}
                  >
                    {item.id}
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    {item.commodity} · {item.corridor}
                  </Text>
                </View>
                <StatusBadge state={item.state} />
              </View>

              {missingDoc && (
                <View
                  style={[
                    styles.inlineAlert,
                    {
                      backgroundColor: LatitudeTokens.status.customsPending.bg,
                      borderColor: LatitudeTokens.status.customsPending.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="warning"
                    size={16}
                    color={LatitudeTokens.status.customsPending.fg}
                  />
                  <Text
                    style={[
                      M3Typography.labelSmall,
                      { color: LatitudeTokens.status.customsPending.fg, flex: 1 },
                    ]}
                  >
                    Missing: {missingDoc.name}
                  </Text>
                </View>
              )}

              <View style={styles.spaciousMetaRow}>
                <Text
                  style={[
                    M3Typography.bodySmall,
                    M3Typography.tabularNums,
                    { color: colors.onSurface },
                  ]}
                >
                  {item.declaredCbm.toFixed(2)} CBM · {item.weightKg} kg
                </Text>
                <Text
                  style={[
                    M3Typography.titleSmall,
                    M3Typography.tabularNums,
                    { color: colors.primary },
                  ]}
                >
                  MYR {item.quoteTotalMYR.toFixed(2)}
                </Text>
              </View>
            </M3Card>
          </Pressable>
        );
      })}

      {/* Live Tracking & Timeline Modal */}
      <Modal
        visible={selected !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
            ]}
          >
            {selected && (
              <ScrollView contentContainerStyle={styles.modalContent}>
                <View style={styles.rowBetween}>
                  <View>
                    <Text
                      style={[
                        M3Typography.titleLarge,
                        M3Typography.tabularNums,
                        { color: colors.onSurface },
                      ]}
                    >
                      {selected.id}
                    </Text>
                    <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                      {selected.commodity} · HS {selected.hsCode}
                    </Text>
                  </View>
                  <StatusBadge state={selected.state} />
                </View>

                <Text style={[M3Typography.bodyMedium, { color: colors.onSurface }]}>
                  {selected.corridor} · {selected.locationLabel}
                </Text>

                {/* IoT Sensor Row */}
                <View style={styles.iotRow}>
                  {[
                    ['Temp', selected.iot.temp],
                    ['Humidity', selected.iot.humidity],
                    ['Shock', selected.iot.shock],
                  ].map(([k, v]) => (
                    <View
                      key={k}
                      style={[
                        styles.iotBox,
                        {
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                        {k}
                      </Text>
                      <Text
                        style={[
                          M3Typography.titleSmall,
                          M3Typography.tabularNums,
                          { color: colors.onSurface },
                        ]}
                      >
                        {v}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Timeline */}
                <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
                  SHIPMENT MILESTONES
                </Text>
                {selected.milestones.map((m, idx) => (
                  <View key={`${m.text}-${idx}`} style={styles.timelineItem}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: m.live
                            ? colors.error
                            : m.done
                            ? colors.secondary
                            : colors.outlineVariant,
                        },
                      ]}
                    />
                    <View style={styles.flex1}>
                      <Text style={[M3Typography.bodyMedium, { color: colors.onSurface }]}>
                        {m.text}
                      </Text>
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          M3Typography.tabularNums,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        {m.time}
                      </Text>
                    </View>
                  </View>
                ))}

                <M3Button label="Close Tracking" onPress={() => setSelected(null)} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  chipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    paddingHorizontal: 16,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  flex1: {
    flex: 1,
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
  spaciousMetaRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight - 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 43, 78, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: M3Shape.cornerExtraLarge,
    borderTopRightRadius: M3Shape.cornerExtraLarge,
    borderWidth: 1,
    maxHeight: '85%',
    padding: 20,
  },
  modalContent: {
    gap: 14,
  },
  iotRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iotBox: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 2,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: M3Shape.cornerFull,
    marginTop: 4,
  },
});
