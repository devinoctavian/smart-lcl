import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppTopBar } from '../../src/components/AppTopBar';
import { AyuAvatar } from '../../src/components/AyuAvatar';
import { BottomSheetModal } from '../../src/components/BottomSheetModal';
import { MiniBarChart, HorizontalBarRow } from '../../src/components/charts';
import { ExceptionCallout } from '../../src/components/ExceptionCallout';
import { GradientHero } from '../../src/components/GradientHero';
import { MaritimeRouteMap } from '../../src/components/MaritimeRouteMap';
import { PremiumButton } from '../../src/components/PremiumButton';
import { ScreenShell } from '../../src/components/ScreenShell';
import { ShipmentDetailSheet } from '../../src/components/ShipmentDetailSheet';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { ExporterShipmentView } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

const MONTHLY_VOLUME = [
  { label: 'Jul', value: 1.1, displayValue: '1.1' },
  { label: 'Aug', value: 1.6, displayValue: '1.6' },
  { label: 'Sep', value: 1.4, displayValue: '1.4' },
  { label: 'Oct', value: 2.0, displayValue: '2.0' },
  { label: 'Nov', value: 2.2, displayValue: '2.2' },
  { label: 'Dec', value: 2.8, displayValue: '2.8' },
];

const MONTHLY_SAVINGS = [
  { label: 'Jul', value: 220, displayValue: '220' },
  { label: 'Aug', value: 310, displayValue: '310' },
  { label: 'Sep', value: 280, displayValue: '280' },
  { label: 'Oct', value: 390, displayValue: '390' },
  { label: 'Nov', value: 410, displayValue: '410' },
  { label: 'Dec', value: 520, displayValue: '520' },
];

export default function ExporterHomeScreen() {
  const router = useRouter();
  const { colors, fonts } = useM3Theme();
  const {
    profile,
    shipments,
    missingDocs,
    containers,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    setPendingAyuPrompt,
  } = useExporterStore();

  const [chartMode, setChartMode] = useState<'volume' | 'savings'>('volume');
  const [notifOpen, setNotifOpen] = useState(false);
  const [detailShipment, setDetailShipment] = useState<ExporterShipmentView | null>(null);

  const activeCount = shipments.filter((s) => s.state !== 'DELIVERED_PAID_OUT').length;
  const liveShipment =
    shipments.find((s) => s.state === 'IN_TRANSIT') ??
    shipments.find((s) => s.id === 'SLC-2026-0412') ??
    shipments[0];

  const [origin, destination] =
    liveShipment && liveShipment.corridor.includes('→')
      ? liveShipment.corridor.split('→').map((s) => s.trim())
      : ['Batam', 'Pasir Gudang'];

  const openNotifications = () => {
    setNotifOpen(true);
    markAllNotificationsRead();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="EXPORTER"
        title="Smart LCL"
        subtitle="Ship Smart. Export Further."
        rightSlot={
          <Pressable
            onPress={openNotifications}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={[
              styles.bellBtn,
              webStyle({ cursor: 'pointer' }),
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Ionicons name="notifications-outline" size={18} color={colors.onSurface} />
            {unreadNotificationsCount > 0 ? (
              <View
                style={[
                  styles.bellDot,
                  { backgroundColor: LatitudeTokens.statusDot.mismatchAlert },
                ]}
              />
            ) : null}
          </Pressable>
        }
      />

      <ScreenShell>
        {/* Maritime Gradient Hero */}
        <GradientHero variant="maritime" padding={20} gap={14}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <Text
                style={[
                  M3Typography.labelSmall,
                  { color: '#7AEBFF', fontFamily: fonts.sansSemiBold, letterSpacing: 0.6 },
                ]}
              >
                {profile.businessName.toUpperCase()}
              </Text>
              <Text
                style={[
                  M3Typography.headlineSmall,
                  { color: '#FFFFFF', fontFamily: fonts.displayExtraBold },
                ]}
              >
                Good morning, {profile.name}
              </Text>
            </View>
            <AyuAvatar size={46} mood="active" />
          </View>

          <View style={styles.heroKpiRow}>
            <View style={styles.heroKpiBox}>
              <Text style={[M3Typography.labelSmall, { color: 'rgba(255,255,255,0.72)', fontFamily: fonts.sansMedium }]}>
                ACTIVE SHIPMENTS
              </Text>
              <Text
                style={[
                  M3Typography.headlineSmall,
                  M3Typography.tabularNums,
                  { color: '#FFFFFF', fontFamily: fonts.displayBold },
                ]}
              >
                {activeCount}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroKpiBox}>
              <Text style={[M3Typography.labelSmall, { color: 'rgba(255,255,255,0.72)', fontFamily: fonts.sansMedium }]}>
                EST. FCL SAVINGS
              </Text>
              <Text
                style={[
                  M3Typography.headlineSmall,
                  M3Typography.tabularNums,
                  { color: '#7AEBFF', fontFamily: fonts.monoSemiBold },
                ]}
              >
                MYR 2,130
              </Text>
            </View>
          </View>

          <View style={styles.heroActions}>
            <Pressable
              onPress={() => router.push('/book')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.heroCtaPrimary,
                webStyle({ cursor: 'pointer' }),
                { opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Ionicons name="add-circle" size={18} color="#0D2B4E" />
              <Text
                style={[
                  M3Typography.labelLarge,
                  { color: '#0D2B4E', fontFamily: fonts.sansBold },
                ]}
              >
                New LCL Quote
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/ayu')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.heroCtaGhost,
                webStyle({ cursor: 'pointer' }),
                { opacity: pressed ? 0.82 : 1 },
              ]}
            >
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
              <Text
                style={[
                  M3Typography.labelLarge,
                  { color: '#FFFFFF', fontFamily: fonts.sansSemiBold },
                ]}
              >
                Ask AYU
              </Text>
            </Pressable>
          </View>
        </GradientHero>

        {/* Exception-First Pinned Alert */}
        {missingDocs.length > 0 ? (
          <ExceptionCallout
            severity="warning"
            title={`${missingDocs.length} Export Document Required`}
            metricBadge="0% ATIGA"
            description={`${missingDocs[0].name} for ${missingDocs[0].shipmentId} (${missingDocs[0].dueDate ?? 'Required before cut-off'}).`}
            actionLabel="Upload Now"
            onPressAction={() => router.push('/documents')}
          />
        ) : (
          <SurfaceCard variant="tonal" padding={12}>
            <View style={styles.allClearRow}>
              <Ionicons name="checkmark-circle" size={18} color={LatitudeTokens.statusDot.delivered} />
              <Text
                style={[
                  M3Typography.labelMedium,
                  { color: colors.onSurface, fontFamily: fonts.sansSemiBold },
                ]}
              >
                All export documents verified and ready for sailing
              </Text>
            </View>
          </SurfaceCard>
        )}

        {/* Quick Actions 2x2 Grid */}
        <View style={styles.quickGrid}>
          {[
            { label: 'Book LCL', sub: 'Instant quote', icon: 'cube-outline' as const, route: '/book' as const, color: colors.primary },
            { label: 'Ask AYU', sub: 'HS & doc help', icon: 'sparkles-outline' as const, route: '/ayu' as const, color: colors.secondary },
            {
              label: 'Doc Vault',
              sub: missingDocs.length > 0 ? `${missingDocs.length} required` : 'All verified',
              icon: 'document-text-outline' as const,
              route: '/documents' as const,
              color: missingDocs.length > 0 ? colors.error : LatitudeTokens.statusDot.delivered,
              badge: missingDocs.length,
            },
            { label: 'Track All', sub: `${shipments.length} shipments`, icon: 'navigate-outline' as const, route: '/shipments' as const, color: colors.primary },
          ].map((tile) => (
            <SurfaceCard
              key={tile.label}
              variant="elevated"
              padding={12}
              gap={4}
              onPress={() => router.push(tile.route)}
              style={styles.quickTile}
            >
              <View style={styles.quickTop}>
                <View style={[styles.quickIcon, { backgroundColor: `${tile.color}18` }]}>
                  <Ionicons name={tile.icon} size={19} color={tile.color} />
                </View>
                {tile.badge && tile.badge > 0 ? (
                  <View style={[styles.quickBadge, { backgroundColor: LatitudeTokens.statusDot.mismatchAlert }]}>
                    <Text style={styles.quickBadgeText}>{tile.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                {tile.label}
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                {tile.sub}
              </Text>
            </SurfaceCard>
          ))}
        </View>

        {/* Featured Active Shipment Card */}
        {liveShipment ? (
          <SurfaceCard
            variant="elevated"
            padding={16}
            gap={12}
            onPress={() => setDetailShipment(liveShipment)}
          >
            <View style={styles.cardHead}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text
                  style={[
                    M3Typography.labelSmall,
                    { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.6 },
                  ]}
                >
                  FEATURED SHIPMENT
                </Text>
                <Text
                  style={[
                    M3Typography.titleMedium,
                    M3Typography.tabularNums,
                    { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
                  ]}
                >
                  {liveShipment.id}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}
                >
                  {liveShipment.commodity} · {liveShipment.corridor}
                </Text>
              </View>
              <StatusPill state={liveShipment.state} />
            </View>

            <MaritimeRouteMap
              origin={origin}
              destination={destination}
              progressPct={liveShipment.progressPct}
              etaLabel={liveShipment.etaLabel}
              compact
            />

            <View style={styles.liveMetaRow}>
              <Text
                style={[
                  M3Typography.labelMedium,
                  M3Typography.tabularNums,
                  { color: colors.onSurface, fontFamily: fonts.monoMedium },
                ]}
              >
                {liveShipment.declaredCbm.toFixed(2)} CBM · {liveShipment.weightKg} kg
              </Text>
              <View style={styles.linkRow}>
                <Text style={[M3Typography.labelMedium, { color: colors.secondary, fontFamily: fonts.sansSemiBold }]}>
                  View Timeline
                </Text>
                <Ionicons name="chevron-forward" size={14} color={colors.secondary} />
              </View>
            </View>
          </SurfaceCard>
        ) : null}

        {/* Monthly Export Volume & Savings Chart */}
        <SurfaceCard variant="elevated" padding={16} gap={12}>
          <View style={styles.cardHead}>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displaySemiBold }]}>
                Export Performance
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                {chartMode === 'volume' ? 'Monthly shipped volume (CBM)' : 'Estimated savings vs 20GP FCL (MYR)'}
              </Text>
            </View>
            <View
              style={[
                styles.segWrap,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
              ]}
            >
              {(['volume', 'savings'] as const).map((m) => {
                const active = chartMode === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setChartMode(m)}
                    style={[
                      styles.segBtn,
                      webStyle({ cursor: 'pointer' }),
                      active ? { backgroundColor: colors.surfaceContainerLowest } : null,
                    ]}
                  >
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        {
                          color: active ? colors.onSurface : colors.onSurfaceVariant,
                          fontFamily: fonts.sansSemiBold,
                        },
                      ]}
                    >
                      {m === 'volume' ? 'CBM' : 'MYR'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <MiniBarChart
            data={chartMode === 'volume' ? MONTHLY_VOLUME : MONTHLY_SAVINGS}
            highlightIndex={5}
            height={128}
          />
        </SurfaceCard>

        {/* Proactive AYU Insight Card */}
        <GradientHero variant="ayu" padding={14} gap={10}>
          <View style={styles.insightRow}>
            <AyuAvatar size={38} mood="active" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansBold }]}>
                AYU Export Insight
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                Batam 20GP is 87% full — lock 1.20 CBM before Dec 22 to keep MYR 95.00/CBM pricing.
              </Text>
            </View>
          </View>
          <PremiumButton
            label="Quote 1.20 CBM with AYU"
            variant="tonal"
            size="sm"
            icon="sparkles-outline"
            iconRight="arrow-forward"
            onPress={() => {
              setPendingAyuPrompt('Quote 1.2 CBM Batam to Pasir Gudang');
              router.push('/ayu');
            }}
          />
        </GradientHero>

        {/* Shared Corridor Spot Rates */}
        <SurfaceCard variant="elevated" padding={16} gap={12}>
          <View style={styles.cardHead}>
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displaySemiBold }]}>
              Upcoming Shared Sailings
            </Text>
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
              MYR / CBM
            </Text>
          </View>
          {containers.slice(0, 2).map((c, idx) => (
            <View key={c.id} style={idx > 0 ? { borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingTop: 12 } : undefined}>
              <View style={styles.sailingRow}>
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                    {c.corridor}
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                    Cut-off {c.cutOffDate} · {c.transitDays}
                  </Text>
                  <HorizontalBarRow
                    label="Container fill"
                    valueText={`${c.fillPct}%`}
                    pct={c.fillPct}
                    color={
                      c.fillPct >= 91
                        ? LatitudeTokens.containerFill.nearFull
                        : LatitudeTokens.containerFill.optimal
                    }
                  />
                </View>
                <View style={styles.rateCol}>
                  <Text
                    style={[
                      M3Typography.titleMedium,
                      M3Typography.tabularNums,
                      { color: colors.primary, fontFamily: fonts.monoSemiBold },
                    ]}
                  >
                    MYR {c.ratePerCbmMYR.toFixed(2)}
                  </Text>
                  <PremiumButton
                    label="Book"
                    size="sm"
                    variant="outlined"
                    onPress={() => router.push('/book')}
                  />
                </View>
              </View>
            </View>
          ))}
        </SurfaceCard>
      </ScreenShell>

      {/* Notification Center Sheet */}
      <BottomSheetModal
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle={`${notifications.length} recent export updates`}
      >
        <View style={{ gap: 10 }}>
          {notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => {
                setNotifOpen(false);
                router.push(n.route);
              }}
              style={[
                styles.notifItem,
                webStyle({ cursor: 'pointer' }),
                {
                  backgroundColor: n.urgent ? colors.errorContainer : colors.surfaceContainerLow,
                  borderColor: n.urgent ? colors.error : colors.outlineVariant,
                },
              ]}
            >
              <View style={styles.notifIcon}>
                <Ionicons
                  name={
                    n.category === 'doc'
                      ? 'warning'
                      : n.category === 'transit'
                      ? 'boat-outline'
                      : n.category === 'payout'
                      ? 'checkmark-circle'
                      : 'pricetag-outline'
                  }
                  size={18}
                  color={n.urgent ? colors.error : colors.secondary}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <View style={styles.notifTop}>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansSemiBold, flex: 1 }]}
                  >
                    {n.title}
                  </Text>
                  <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                    {n.time}
                  </Text>
                </View>
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                  {n.body}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </BottomSheetModal>

      {/* Rich Shipment Detail Sheet */}
      <ShipmentDetailSheet
        shipment={detailShipment}
        visible={detailShipment !== null}
        onClose={() => setDetailShipment(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroKpiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: M3Shape.cornerMedium,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 14,
  },
  heroKpiBox: {
    flex: 1,
    gap: 2,
  },
  heroDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  heroCtaPrimary: {
    flex: 1.35,
    minHeight: 46,
    borderRadius: M3Shape.cornerControl,
    backgroundColor: '#00D4FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
  },
  heroCtaGhost: {
    flex: 1,
    minHeight: 46,
    borderRadius: M3Shape.cornerControl,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  allClearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickTile: {
    width: '48.2%',
    minWidth: 140,
    flexGrow: 1,
  },
  quickTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 99,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  liveMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  segWrap: {
    flexDirection: 'row',
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sailingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  rateCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  notifIcon: {
    marginTop: 2,
  },
  notifTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
