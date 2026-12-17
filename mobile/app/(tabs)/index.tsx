import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AyuAvatar } from '../../src/components/AyuAvatar';
import { ExceptionBanner } from '../../src/components/ExceptionBanner';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StatusBadge } from '../../src/components/StatusBadge';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

export default function ExporterHomeScreen() {
  const router = useRouter();
  const { colors } = useM3Theme();
  const { profile, shipments, missingDocs } = useExporterStore();

  const liveShipment =
    shipments.find((s) => s.id === 'SLC-2026-0412') ?? shipments[0];

  return (
    <ScreenShell>
      {/* AYU Greeting Card */}
      <M3Card variant="tonal">
        <View style={styles.ayuHeader}>
          <AyuAvatar size={44} />
          <View style={styles.ayuTextWrap}>
            <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
              AYU: Hi {profile.name}, ready to ship?
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              {profile.businessName} · {profile.location}
            </Text>
          </View>
        </View>
        <View style={styles.rowGap}>
          <M3Button
            label="New 1.20 CBM Quote"
            onPress={() => router.push('/book')}
            style={styles.flexBtn}
          />
          <M3Button
            label="Ask AYU"
            variant="tonal"
            onPress={() => router.push('/ayu')}
            style={styles.flexBtn}
          />
        </View>
      </M3Card>

      {/* Flexport Latitude Exception-First Alert */}
      {missingDocs.length > 0 && (
        <ExceptionBanner
          title={`Action Required: ${missingDocs.length} Missing Export Document`}
          description={`${missingDocs[0].name} for ${missingDocs[0].shipmentId} (${missingDocs[0].dueDate ?? 'Required before cut-off'}).`}
          actionLabel="Upload Certificate Now"
          onPressAction={() => router.push('/documents')}
        />
      )}

      {/* Primary Live Tracking Card */}
      {liveShipment && (
        <M3Card>
          <View style={styles.cardTopRow}>
            <View>
              <Text
                style={[
                  M3Typography.titleMedium,
                  M3Typography.tabularNums,
                  { color: colors.onSurface },
                ]}
              >
                {liveShipment.id}
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                {liveShipment.commodity} · {liveShipment.corridor}
              </Text>
            </View>
            <StatusBadge state={liveShipment.state} />
          </View>

          <View style={[styles.progressTrack, { backgroundColor: colors.outlineVariant }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${liveShipment.progressPct}%`,
                  backgroundColor: colors.secondary,
                },
              ]}
            />
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                VOLUME / WEIGHT
              </Text>
              <Text
                style={[
                  M3Typography.titleSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurface },
                ]}
              >
                {liveShipment.declaredCbm.toFixed(2)} CBM / {liveShipment.weightKg} kg
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                EST. ARRIVAL
              </Text>
              <Text
                style={[
                  M3Typography.titleSmall,
                  M3Typography.tabularNums,
                  { color: colors.secondary },
                ]}
              >
                {liveShipment.etaLabel}
              </Text>
            </View>
          </View>

          <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
            {liveShipment.locationLabel}
          </Text>

          <M3Button
            label="Track Live Timeline"
            variant="outlined"
            onPress={() => router.push('/shipments')}
          />
        </M3Card>
      )}

      {/* Market Rate Ticker */}
      <M3Card variant="tonal">
        <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
          CORRIDOR SPOT RATES (ADR-001)
        </Text>
        <View style={styles.spaciousRow}>
          <View>
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
              Batam → Pasir Gudang
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              20GP Shared · Cut-off Dec 22 · 87% full
            </Text>
          </View>
          <Text
            style={[
              M3Typography.titleMedium,
              M3Typography.tabularNums,
              { color: colors.primary },
            ]}
          >
            MYR 95.00/CBM
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />
        <View style={styles.spaciousRow}>
          <View>
            <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
              Jakarta → Port Klang
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              20GP Shared · Cut-off Dec 24 · 91% full
            </Text>
          </View>
          <Text
            style={[
              M3Typography.titleMedium,
              M3Typography.tabularNums,
              { color: colors.primary },
            ]}
          >
            MYR 157.60/CBM
          </Text>
        </View>
      </M3Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  ayuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ayuTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  flexBtn: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  progressTrack: {
    height: 8,
    borderRadius: M3Shape.cornerFull,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: M3Shape.cornerFull,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricItem: {
    flex: 1,
    gap: 2,
  },
  spaciousRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  divider: {
    height: 1,
  },
});
