import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppTopBar } from '../../src/components/AppTopBar';
import { BottomSheetModal } from '../../src/components/BottomSheetModal';
import { GradientHero } from '../../src/components/GradientHero';
import { LandedCostWaterfall } from '../../src/components/LandedCostWaterfall';
import { MaritimeRouteMap } from '../../src/components/MaritimeRouteMap';
import { PremiumButton } from '../../src/components/PremiumButton';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { round2 } from '../../src/domain/calculations';
import { ShipmentDoc } from '../../src/domain/types';
import { useImporterStore } from '../../src/state/ImporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

const MALAYSIA_RAILS = [
  { id: 'fpx-mbb', label: 'FPX · Maybank2u', sub: 'Instant Malaysia transfer', icon: 'business-outline' as const },
  { id: 'fpx-cimb', label: 'FPX · CIMB Clicks', sub: 'Instant Malaysia transfer', icon: 'business-outline' as const },
  { id: 'fpx-pbb', label: 'FPX · Public Bank', sub: 'Instant Malaysia transfer', icon: 'business-outline' as const },
  { id: 'card', label: 'Corporate Card', sub: 'Visa / Mastercard MYR', icon: 'card-outline' as const },
];

export default function MalaysianImporterWebScreen() {
  const { mode, colors, statusPalette, fonts } = useM3Theme();
  const { showToast } = useToast();
  const {
    shipment,
    linkToken,
    receiptCheck,
    payDuties,
    attachDeliveryPhoto,
    confirmReceipt,
  } = useImporterStore();

  const [paymentSheetOpen, setPaymentSheetOpen] = useState(false);
  const [selectedRail, setSelectedRail] = useState(MALAYSIA_RAILS[0].id);
  const [previewDoc, setPreviewDoc] = useState<ShipmentDoc | null>(null);
  const [docsExpanded, setDocsExpanded] = useState(true);

  const dutiesDueMYR = round2(
    shipment.landedCost.importDutyMYR + shipment.landedCost.sstMYR
  );
  const [origin, destination] = shipment.corridor.includes('→')
    ? shipment.corridor.split('→').map((s) => s.trim())
    : ['Batam', 'Pasir Gudang'];

  const isDelivered = shipment.state === 'DELIVERED_PAID_OUT';

  const handleCopyLink = () => {
    showToast({
      tone: 'info',
      title: 'Tracking Link Copied',
      description: `smartlcl.app/t/${linkToken}`,
    });
  };

  const handleConfirmPayment = () => {
    payDuties();
    setPaymentSheetOpen(false);
    showToast({
      tone: 'success',
      title: `Duties Paid · MYR ${dutiesDueMYR.toFixed(2)}`,
      description: `Digital receipt DUTY-MY-${shipment.id.slice(-4)} ready.`,
    });
  };

  const handleAttachPhoto = () => {
    attachDeliveryPhoto('IMG_KL_BOUTIQUE_0412.jpg');
    showToast({
      tone: 'success',
      title: 'Delivery Photo Attached',
      description: 'IMG_KL_BOUTIQUE_0412.jpg ready for receipt confirmation.',
    });
  };

  const handleConfirmReceipt = () => {
    const ok = confirmReceipt();
    if (ok) {
      showToast({
        tone: 'success',
        title: 'Receipt Confirmed',
        description: 'Shipment marked delivered and exporter payout released.',
      });
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="IMPORTER"
        title="Smart LCL"
        subtitle={`Tracking Link · ${linkToken}`}
        showThemeToggle
        minimalWorkspaceIcon
        rightSlot={
          <Pressable
            onPress={handleCopyLink}
            accessibilityRole="button"
            accessibilityLabel="Copy tracking link"
            style={[
              styles.copyBtn,
              webStyle({ cursor: 'pointer' }),
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Ionicons name="share-outline" size={16} color={colors.onSurface} />
          </Pressable>
        }
      />

      <ScreenShell maxWidth={520} paddingBottom={48}>
        {/* Verified Link Trust Pill */}
        <View style={styles.trustRow}>
          <View
            style={[
              styles.verifiedChip,
              {
                backgroundColor: statusPalette.delivered.bg,
                borderColor: statusPalette.delivered.border,
              },
            ]}
          >
            <Ionicons name="lock-closed" size={12} color={statusPalette.delivered.fg} />
            <Text
              style={[
                M3Typography.labelSmall,
                { color: statusPalette.delivered.fg, fontFamily: fonts.sansBold },
              ]}
            >
              Verified No-Install Buyer Link
            </Text>
          </View>
          <Text
            style={[
              M3Typography.labelSmall,
              M3Typography.tabularNums,
              { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
            ]}
          >
            {linkToken}
          </Text>
        </View>

        {/* Maritime Live Hero */}
        <GradientHero variant="maritime" padding={20} gap={12}>
          <View style={styles.heroHead}>
            <View style={{ gap: 3 }}>
              <View style={styles.heroTopLine}>
                <Text
                  style={[
                    M3Typography.monoSmall,
                    M3Typography.tabularNums,
                    { color: '#7AEBFF', fontFamily: fonts.monoSemiBold },
                  ]}
                >
                  {shipment.id}
                </Text>
                <View style={styles.etaBox}>
                  <Ionicons name="time-outline" size={12} color="#0D2B4E" />
                  <Text
                    numberOfLines={1}
                    style={[
                      M3Typography.labelSmall,
                      M3Typography.tabularNums,
                      { color: '#0D2B4E', fontFamily: fonts.monoSemiBold },
                    ]}
                  >
                    {isDelivered
                      ? 'Delivered'
                      : shipment.etaLabel.replace(/^ETA\s+/i, '')}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  M3Typography.headlineSmall,
                  { color: '#FFFFFF', fontFamily: fonts.displayExtraBold },
                ]}
              >
                {isDelivered ? 'Delivered Safely' : 'Arriving Soon'}
              </Text>
              <Text
                style={[
                  M3Typography.bodySmall,
                  { color: 'rgba(255,255,255,0.82)', fontFamily: fonts.sansRegular },
                ]}
              >
                {shipment.commodity} · {shipment.corridor}
              </Text>
            </View>
          </View>

          <MaritimeRouteMap
            origin={origin}
            destination={destination}
            progressPct={shipment.progressPct}
            etaLabel={
              isDelivered
                ? 'Delivered'
                : shipment.etaLabel.split('—')[0].trim()
            }
          />
        </GradientHero>

        {/* Live Milestone Timeline */}
        <SurfaceCard variant="elevated" padding={16} gap={12}>
          <View style={styles.cardHead}>
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
              Transit Milestones
            </Text>
            <StatusPill state={shipment.state} />
          </View>

          <View style={styles.timeline}>
            {shipment.milestones.map((m, idx) => {
              const isLast = idx === shipment.milestones.length - 1;
              const dotColor = m.live
                ? LatitudeTokens.statusDot.inTransit
                : m.done
                ? LatitudeTokens.statusDot.delivered
                : colors.outlineVariant;
              return (
                <View key={`${m.text}-${idx}`} style={styles.timelineRow}>
                  <View style={styles.spineCol}>
                    <View
                      style={[
                        styles.nodeCircle,
                        {
                          width: m.live ? 16 : 11,
                          height: m.live ? 16 : 11,
                          backgroundColor: dotColor,
                          borderWidth: m.live ? 3 : 0,
                          borderColor: m.live ? `${dotColor}55` : 'transparent',
                        },
                      ]}
                    />
                    {!isLast ? (
                      <View
                        style={[
                          styles.spineLine,
                          {
                            backgroundColor: m.done
                              ? LatitudeTokens.statusDot.delivered
                              : colors.outlineVariant,
                          },
                        ]}
                      />
                    ) : null}
                  </View>
                  <View style={[styles.milestoneText, !isLast ? { paddingBottom: 14 } : null]}>
                    <Text
                      style={[
                        M3Typography.bodyMedium,
                        {
                          color: m.done || m.live ? colors.onSurface : colors.onSurfaceVariant,
                          fontFamily: m.live ? fonts.sansBold : m.done ? fonts.sansMedium : fonts.sansRegular,
                        },
                      ]}
                    >
                      {m.text}
                    </Text>
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        M3Typography.tabularNums,
                        { color: m.live ? colors.secondary : colors.onSurfaceVariant, fontFamily: fonts.monoMedium },
                      ]}
                    >
                      {m.time}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </SurfaceCard>

        {/* Landed Cost Waterfall (Strict Importer RBAC: Zero exporter margin/rate) */}
        <SurfaceCard variant="elevated" padding={16} gap={14}>
          <View style={styles.cardHead}>
            <View style={{ gap: 1 }}>
              <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                Landed Cost Breakdown
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                Transparent buyer duties & destination taxes (MYR)
              </Text>
            </View>
          </View>

          <LandedCostWaterfall
            freightMYR={shipment.landedCost.freightMYR}
            importDutyMYR={shipment.landedCost.importDutyMYR}
            sstMYR={shipment.landedCost.sstMYR}
            totalMYR={shipment.landedCost.totalMYR}
            tariffLabel="Import Duty (uCustoms)"
            paid={shipment.dutiesPaid}
          />

          {shipment.dutiesPaid ? (
            <View
              style={[
                styles.receiptBanner,
                { backgroundColor: statusPalette.delivered.bg, borderColor: statusPalette.delivered.border },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color={statusPalette.delivered.fg} />
              <View style={{ flex: 1 }}>
                <Text style={[M3Typography.labelLarge, { color: statusPalette.delivered.fg, fontFamily: fonts.sansBold }]}>
                  Duties Paid · Digital Receipt Ready
                </Text>
                <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: statusPalette.delivered.fg, fontFamily: fonts.monoMedium }]}>
                  Ref: DUTY-MY-{shipment.id.slice(-4)} · MYR {dutiesDueMYR.toFixed(2)}
                </Text>
              </View>
            </View>
          ) : (
            <PremiumButton
              label={`Pay Import Duties · MYR ${dutiesDueMYR.toFixed(2)}`}
              icon="card-outline"
              size="lg"
              onPress={() => setPaymentSheetOpen(true)}
            />
          )}
        </SurfaceCard>

        {/* Shared Clearance Documents (non-export only) */}
        <SurfaceCard variant="elevated" padding={16} gap={10}>
          <Pressable
            onPress={() => setDocsExpanded((v) => !v)}
            style={[styles.cardHead, webStyle({ cursor: 'pointer' })]}
          >
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
              Shared Clearance Docs ({shipment.documents.length})
            </Text>
            <Ionicons
              name={docsExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.onSurfaceVariant}
            />
          </Pressable>

          {docsExpanded
            ? shipment.documents.map((doc) => (
                <Pressable
                  key={doc.id}
                  onPress={() => setPreviewDoc(doc)}
                  style={[
                    styles.docRow,
                    webStyle({ cursor: 'pointer' }),
                    {
                      backgroundColor: colors.surfaceContainerLow,
                      borderColor: colors.outlineVariant,
                    },
                  ]}
                >
                  <Ionicons name="document-text-outline" size={18} color={colors.secondary} />
                  <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansSemiBold, flex: 1 }]}>
                    {doc.name}
                  </Text>
                  <StatusPill label={doc.status} tone="delivered" />
                  <Ionicons name="eye-outline" size={16} color={colors.onSurfaceVariant} />
                </Pressable>
              ))
            : null}
        </SurfaceCard>

        {/* Confirm Delivery Receipt with Photo Proof */}
        <SurfaceCard variant="elevated" padding={16} gap={12}>
          <View style={styles.cardHead}>
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
              Confirm Delivery Receipt
            </Text>
            {isDelivered ? <StatusPill label="Completed" tone="delivered" /> : null}
          </View>

          {/* 2-step unlock checklist */}
          <View style={styles.unlockRow}>
            {[
              { label: '1. Duties Paid', done: shipment.dutiesPaid },
              { label: '2. Photo Attached', done: Boolean(shipment.deliveryPhotoName) },
            ].map((s) => (
              <View
                key={s.label}
                style={[
                  styles.unlockPill,
                  {
                    backgroundColor: s.done ? statusPalette.delivered.bg : colors.surfaceContainerLow,
                    borderColor: s.done ? statusPalette.delivered.border : colors.outlineVariant,
                  },
                ]}
              >
                <Ionicons
                  name={s.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={s.done ? statusPalette.delivered.fg : colors.onSurfaceVariant}
                />
                <Text
                  style={[
                    M3Typography.labelSmall,
                    { color: s.done ? statusPalette.delivered.fg : colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold },
                  ]}
                >
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Photo Proof Card */}
          <Pressable
            disabled={isDelivered}
            onPress={handleAttachPhoto}
            style={[
              styles.photoBox,
              webStyle({ cursor: isDelivered ? 'default' : 'pointer' }),
              {
                backgroundColor: shipment.deliveryPhotoName
                  ? statusPalette.atCfs.bg
                  : colors.surfaceContainerLow,
                borderColor: shipment.deliveryPhotoName
                  ? statusPalette.atCfs.border
                  : colors.outline,
              },
            ]}
          >
            <View style={[styles.photoThumb, { backgroundColor: mode === 'dark' ? '#09303E' : '#0D2B4E' }]}>
              <Ionicons
                name={shipment.deliveryPhotoName ? 'image' : 'camera-outline'}
                size={24}
                color="#00D4FF"
              />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                {shipment.deliveryPhotoName ? 'Delivery Photo Attached' : 'Take or Upload Delivery Photo'}
              </Text>
              <Text
                style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}
              >
                {shipment.deliveryPhotoName ?? 'Tap to capture proof of delivery'}
              </Text>
            </View>
          </Pressable>

          {isDelivered ? (
            <View
              style={[
                styles.receiptBanner,
                { backgroundColor: statusPalette.delivered.bg, borderColor: statusPalette.delivered.border },
              ]}
            >
              <Ionicons name="checkmark-done-circle" size={22} color={statusPalette.delivered.fg} />
              <View style={{ flex: 1 }}>
                <Text style={[M3Typography.labelLarge, { color: statusPalette.delivered.fg, fontFamily: fonts.sansBold }]}>
                  Delivery Confirmed & Payout Released
                </Text>
                <Text style={[M3Typography.bodySmall, { color: statusPalette.delivered.fg }]}>
                  Thank you for confirming receipt of {shipment.id}.
                </Text>
              </View>
            </View>
          ) : (
            <PremiumButton
              label="Confirm Receipt"
              icon="checkmark-circle-outline"
              size="lg"
              disabled={!receiptCheck.allowed || !shipment.deliveryPhotoName}
              onPress={handleConfirmReceipt}
            />
          )}
        </SurfaceCard>
      </ScreenShell>

      {/* Duty Payment Bottom Sheet */}
      <BottomSheetModal
        visible={paymentSheetOpen}
        onClose={() => setPaymentSheetOpen(false)}
        title="Pay Import Duty & SST"
        subtitle={`${shipment.id} · MYR ${dutiesDueMYR.toFixed(2)} payable`}
        footer={
          <PremiumButton
            label={`Pay MYR ${dutiesDueMYR.toFixed(2)} Now`}
            icon="lock-closed"
            size="lg"
            onPress={handleConfirmPayment}
          />
        }
      >
        <View style={{ gap: 8 }}>
          {MALAYSIA_RAILS.map((rail) => {
            const active = selectedRail === rail.id;
            return (
              <Pressable
                key={rail.id}
                onPress={() => setSelectedRail(rail.id)}
                style={[
                  styles.railRow,
                  webStyle({ cursor: 'pointer' }),
                  {
                    backgroundColor: active ? colors.primaryContainer : colors.surfaceContainerLow,
                    borderColor: active ? colors.primary : colors.outlineVariant,
                  },
                ]}
              >
                <Ionicons
                  name={rail.icon}
                  size={20}
                  color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[M3Typography.labelLarge, { color: active ? colors.onPrimaryContainer : colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                    {rail.label}
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant, opacity: 0.8 }]}>
                    {rail.sub}
                  </Text>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? colors.onPrimaryContainer : colors.outline}
                />
              </Pressable>
            );
          })}
        </View>
      </BottomSheetModal>

      {/* Shared Document Preview Sheet */}
      <BottomSheetModal
        visible={previewDoc !== null}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name ?? 'Clearance Document'}
        subtitle={previewDoc ? `${shipment.id} · Shared with Importer` : undefined}
      >
        {previewDoc ? (
          <View
            style={[
              styles.paperBox,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            {[
              ['Document ID', previewDoc.id],
              ['Shipment ID', shipment.id],
              ['Corridor', shipment.corridor],
              ['Status', previewDoc.status],
            ].map(([k, v]) => (
              <View key={k} style={styles.paperLine}>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>{k}</Text>
                <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  copyBtn: {
    width: 38,
    height: 38,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  verifiedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  heroHead: {
    gap: 6,
  },
  heroTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  etaBox: {
    backgroundColor: '#00D4FF',
    borderRadius: M3Shape.cornerFull,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timeline: {
    paddingLeft: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  spineCol: {
    width: 18,
    alignItems: 'center',
  },
  nodeCircle: {
    borderRadius: 99,
    marginTop: 3,
  },
  spineLine: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginTop: 2,
  },
  milestoneText: {
    flex: 1,
    gap: 1,
  },
  receiptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  docRow: {
    minHeight: 48,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  unlockRow: {
    flexDirection: 'row',
    gap: 8,
  },
  unlockPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoBox: {
    minHeight: 72,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  photoThumb: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railRow: {
    minHeight: 56,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paperBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  paperLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
});
