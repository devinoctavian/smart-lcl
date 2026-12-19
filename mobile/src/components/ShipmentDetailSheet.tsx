import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ExporterShipmentView } from '../domain/types';
import { useExporterStore } from '../state/ExporterStore';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';
import { BottomSheetModal } from './BottomSheetModal';
import { MaritimeRouteMap } from './MaritimeRouteMap';
import { PremiumButton } from './PremiumButton';
import { StatusPill } from './StatusPill';

const CANONICAL_STAGES = [
  'Booked & Paid',
  'Pickup to CFS',
  'CFS Measured',
  'Loaded & Sealed',
  'CEISA 4.0 Cleared',
  'Sea Transit',
  'Duty & Delivery',
  'Delivered & Settled',
];

function inferStageIndex(state: ExporterShipmentView['state']): number {
  switch (state) {
    case 'DRAFT_QUOTE':
    case 'BOOKED_PAID':
      return 0;
    case 'INCOMING_CFS':
    case 'SIZE_MISMATCH_ALERT':
      return 2;
    case 'LOADED_SEALED':
      return 3;
    case 'CUSTOMS_REVIEW':
    case 'HS_FLAGGED':
      return 4;
    case 'CUSTOMS_CLEARED':
      return 4;
    case 'IN_TRANSIT':
      return 5;
    case 'DUTY_PENDING':
      return 6;
    case 'DELIVERED_PAID_OUT':
      return 7;
    default:
      return 0;
  }
}

export function ShipmentDetailSheet({
  shipment,
  visible,
  onClose,
}: {
  shipment: ExporterShipmentView | null;
  visible: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { colors, statusPalette, fonts } = useM3Theme();
  const { setPendingAyuPrompt } = useExporterStore();

  if (!shipment) return null;

  const [origin, destination] = shipment.corridor.includes('→')
    ? shipment.corridor.split('→').map((s) => s.trim())
    : ['Batam', 'Pasir Gudang'];

  const activeStage = inferStageIndex(shipment.state);

  const handleAskAyu = () => {
    setPendingAyuPrompt(`Track ${shipment.id}`);
    onClose();
    router.push('/ayu');
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={shipment.id}
      subtitle={`${shipment.commodity} · HS ${shipment.hsCode}`}
      headerRight={<StatusPill state={shipment.state} size="md" />}
      footer={
        <View style={styles.footerRow}>
          <PremiumButton
            label={`Ask AYU about ${shipment.id.replace('SLC-2026-', '#')}`}
            icon="sparkles-outline"
            variant="tonal"
            onPress={handleAskAyu}
            style={{ flex: 1 }}
          />
          <PremiumButton
            label="Close"
            variant="filled"
            onPress={onClose}
          />
        </View>
      }
    >
      {/* Maritime Route Map */}
      <MaritimeRouteMap
        origin={origin}
        destination={destination}
        progressPct={shipment.progressPct}
        etaLabel={shipment.etaLabel}
      />

      {/* Core metrics strip */}
      <View
        style={[
          styles.summaryGrid,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.summaryCell}>
          <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
            VOLUME
          </Text>
          <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
            {shipment.declaredCbm.toFixed(2)} CBM
          </Text>
        </View>
        <View style={[styles.vDiv, { backgroundColor: colors.outlineVariant }]} />
        <View style={styles.summaryCell}>
          <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
            WEIGHT
          </Text>
          <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
            {shipment.weightKg} kg
          </Text>
        </View>
        <View style={[styles.vDiv, { backgroundColor: colors.outlineVariant }]} />
        <View style={styles.summaryCell}>
          <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
            FREIGHT
          </Text>
          <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
            MYR {shipment.quoteTotalMYR.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* IoT Telemetry */}
      <View style={styles.iotRow}>
        {[
          { label: 'Temp', value: shipment.iot.temp, icon: 'thermometer-outline' as const },
          { label: 'Humidity', value: shipment.iot.humidity, icon: 'water-outline' as const },
          { label: 'Shock', value: shipment.iot.shock, icon: 'pulse-outline' as const },
        ].map((s) => (
          <View
            key={s.label}
            style={[
              styles.iotTile,
              {
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Ionicons name={s.icon} size={16} color={colors.secondary} />
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
              {s.label}
            </Text>
            <Text
              style={[
                M3Typography.labelLarge,
                M3Typography.tabularNums,
                { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
              ]}
            >
              {s.value}
            </Text>
          </View>
        ))}
      </View>

      {/* Connected 8-stage vertical lifecycle timeline */}
      <View style={{ gap: 6 }}>
        <Text
          style={[
            M3Typography.labelSmall,
            {
              color: colors.onSurfaceVariant,
              fontFamily: fonts.sansSemiBold,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
            },
          ]}
        >
          8-Stage Shipment Lifecycle
        </Text>
        <View style={styles.timeline}>
          {CANONICAL_STAGES.map((stage, idx) => {
            const done = idx < activeStage || (idx === 7 && shipment.state === 'DELIVERED_PAID_OUT');
            const live = idx === activeStage && shipment.state !== 'DELIVERED_PAID_OUT';
            const isLast = idx === CANONICAL_STAGES.length - 1;
            const dotColor = done
              ? LatitudeTokens.statusDot.delivered
              : live
              ? LatitudeTokens.statusDot.inTransit
              : colors.outlineVariant;
            const matchingMilestone =
              idx === activeStage
                ? shipment.milestones.find((m) => m.live) ?? shipment.milestones[shipment.milestones.length - 1]
                : undefined;

            return (
              <View key={stage} style={styles.timelineRow}>
                <View style={styles.spineCol}>
                  <View
                    style={[
                      styles.nodeCircle,
                      {
                        backgroundColor: done || live ? dotColor : colors.surfaceContainerHighest,
                        borderColor: live ? `${dotColor}55` : 'transparent',
                        borderWidth: live ? 4 : 0,
                        width: live ? 18 : 12,
                        height: live ? 18 : 12,
                      },
                    ]}
                  />
                  {!isLast ? (
                    <View
                      style={[
                        styles.spineLine,
                        {
                          backgroundColor: done
                            ? LatitudeTokens.statusDot.delivered
                            : colors.outlineVariant,
                        },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={[styles.stageText, !isLast ? { paddingBottom: 14 } : null]}>
                  <Text
                    style={[
                      M3Typography.bodyMedium,
                      {
                        color: done || live ? colors.onSurface : colors.onSurfaceVariant,
                        fontFamily: live ? fonts.sansBold : done ? fonts.sansMedium : fonts.sansRegular,
                      },
                    ]}
                  >
                    {stage}
                  </Text>
                  {matchingMilestone ? (
                    <Text
                      style={[
                        M3Typography.bodySmall,
                        M3Typography.tabularNums,
                        { color: colors.secondary, fontFamily: fonts.sansMedium },
                      ]}
                    >
                      {matchingMilestone.text} · {matchingMilestone.time}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Inline Documents Status */}
      <View style={{ gap: 8 }}>
        <Text
          style={[
            M3Typography.labelSmall,
            {
              color: colors.onSurfaceVariant,
              fontFamily: fonts.sansSemiBold,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
            },
          ]}
        >
          Shipment Documents ({shipment.documents.length})
        </Text>
        {shipment.documents.map((doc) => {
          const tone =
            doc.status === 'Verified'
              ? 'delivered'
              : doc.status === 'Required'
              ? 'customsPending'
              : 'booked';
          const pal = statusPalette[tone];
          return (
            <Pressable
              key={doc.id}
              onPress={() => {
                onClose();
                router.push('/documents');
              }}
              style={[
                styles.docRow,
                webStyle({ cursor: 'pointer' }),
                {
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <Ionicons
                name={doc.status === 'Required' ? 'alert-circle' : 'document-text-outline'}
                size={18}
                color={doc.status === 'Required' ? pal.fg : colors.primary}
              />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  numberOfLines={1}
                  style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}
                >
                  {doc.name}
                </Text>
                {doc.dueDate ? (
                  <Text style={[M3Typography.bodySmall, { color: pal.fg, fontFamily: fonts.sansMedium }]}>
                    {doc.dueDate}
                  </Text>
                ) : null}
              </View>
              <StatusPill label={doc.status} tone={tone} />
            </Pressable>
          );
        })}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  summaryGrid: {
    flexDirection: 'row',
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  vDiv: {
    width: 1,
  },
  iotRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iotTile: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  timeline: {
    paddingLeft: 4,
    paddingTop: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  spineCol: {
    width: 20,
    alignItems: 'center',
  },
  nodeCircle: {
    borderRadius: M3Shape.cornerFull,
    marginTop: 2,
  },
  spineLine: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginTop: 2,
  },
  stageText: {
    flex: 1,
    gap: 1,
  },
  docRow: {
    minHeight: 48,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
