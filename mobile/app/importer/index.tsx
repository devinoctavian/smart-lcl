import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { RoleSwitcherButton } from '../../src/components/RoleSwitcherModal';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StatusBadge } from '../../src/components/StatusBadge';
import { round2 } from '../../src/domain/calculations';
import { useImporterStore } from '../../src/state/ImporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

export default function MalaysianImporterWebScreen() {
  const { mode, colors, toggleTheme } = useM3Theme();
  const {
    shipment,
    linkToken,
    receiptCheck,
    payDuties,
    attachDeliveryPhoto,
    confirmReceipt,
  } = useImporterStore();

  const dutiesDueMYR = round2(
    shipment.landedCost.importDutyMYR + shipment.landedCost.sstMYR
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      {/* No-Install Mobile Web Top Bar */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.titleBlock}>
          <Text
            style={[
              M3Typography.titleSmall,
              M3Typography.tabularNums,
              { color: colors.onSurface },
            ]}
          >
            Your shipment {shipment.id}
          </Text>
          <Text
            style={[
              M3Typography.labelSmall,
              M3Typography.tabularNums,
              { color: colors.onSurfaceVariant },
            ]}
          >
            No-Install Link · {linkToken}
          </Text>
        </View>

        <View style={styles.topActions}>
          <RoleSwitcherButton currentRole="IMPORTER" />
          <View style={[styles.rbacPill, { backgroundColor: colors.secondaryContainer }]}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSecondaryContainer }]}>
              Importer RBAC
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

      <ScreenShell>
        {/* 1. Live Vessel Position & ETA */}
        <M3Card>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                {shipment.state === 'DELIVERED_PAID_OUT'
                  ? `${shipment.id} delivered`
                  : `${shipment.id} is on the vessel`}
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                {shipment.commodity} · {shipment.corridor}
              </Text>
            </View>
            <StatusBadge state={shipment.state} />
          </View>

          <View style={[styles.progressTrack, { backgroundColor: colors.outlineVariant }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${shipment.progressPct}%`,
                  backgroundColor:
                    shipment.state === 'DELIVERED_PAID_OUT'
                      ? LatitudeTokens.containerFill.nearFull
                      : colors.secondary,
                },
              ]}
            />
          </View>

          <View style={styles.rowBetween}>
            <Text
              style={[
                M3Typography.titleSmall,
                M3Typography.tabularNums,
                { color: colors.secondary },
              ]}
            >
              {shipment.etaLabel}
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              {shipment.locationLabel}
            </Text>
          </View>

          {shipment.milestones.map((m, idx) => (
            <View key={`${m.text}-${idx}`} style={styles.milestoneRow}>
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
                <Text style={[M3Typography.bodySmall, { color: colors.onSurface }]}>
                  {m.text}
                </Text>
              </View>
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                {m.time}
              </Text>
            </View>
          ))}
        </M3Card>

        {/* 2. Landed Cost + Shared Documents */}
        <M3Card>
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Landed cost + documents
          </Text>

          {[
            ['Freight', shipment.landedCost.freightMYR],
            ['Import duty', shipment.landedCost.importDutyMYR],
            ['Sales tax (SST)', shipment.landedCost.sstMYR],
          ].map(([label, amt]) => (
            <View
              key={label as string}
              style={[styles.spaciousLine, { borderBottomColor: colors.outlineVariant }]}
            >
              <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant }]}>
                {label}
              </Text>
              <Text
                style={[
                  M3Typography.titleSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurface },
                ]}
              >
                MYR {(amt as number).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
              Total landed cost
            </Text>
            <Text
              style={[
                M3Typography.titleLarge,
                M3Typography.tabularNums,
                { color: colors.primary },
              ]}
            >
              MYR {shipment.landedCost.totalMYR.toFixed(2)}
            </Text>
          </View>

          <View style={[styles.docsHeader, { borderTopColor: colors.outlineVariant }]}>
            <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
              Docs ({shipment.documents.length})
            </Text>
          </View>
          {shipment.documents.map((doc) => (
            <View
              key={doc.id}
              style={[
                styles.docItem,
                {
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={[M3Typography.bodySmall, { color: colors.onSurface, flex: 1 }]}>
                {doc.name}
              </Text>
              <Text
                style={[
                  M3Typography.labelSmall,
                  { color: LatitudeTokens.status.cleared.fg },
                ]}
              >
                {doc.status}
              </Text>
            </View>
          ))}
        </M3Card>

        {/* 3. Pay Duties */}
        <M3Card>
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Customs duties & SST
          </Text>
          {shipment.dutiesPaid ? (
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor: LatitudeTokens.status.cleared.bg,
                  borderColor: LatitudeTokens.status.cleared.border,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={LatitudeTokens.status.cleared.fg}
              />
              <Text
                style={[
                  M3Typography.titleSmall,
                  M3Typography.tabularNums,
                  { color: LatitudeTokens.status.cleared.fg, flex: 1 },
                ]}
              >
                Duties paid · Receipt {shipment.dutyReceiptRef}
              </Text>
            </View>
          ) : (
            <M3Button
              label={`Pay duties (MYR ${dutiesDueMYR.toFixed(2)})`}
              onPress={payDuties}
            />
          )}
        </M3Card>

        {/* 4. Confirm Receipt with Photo */}
        <M3Card>
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Confirm delivery with photo
          </Text>

          <View
            style={[
              styles.photoBox,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: shipment.deliveryPhotoName
                  ? LatitudeTokens.status.cleared.border
                  : colors.outline,
              },
            ]}
          >
            <Ionicons
              name={shipment.deliveryPhotoName ? 'image' : 'camera-outline'}
              size={28}
              color={
                shipment.deliveryPhotoName
                  ? LatitudeTokens.status.cleared.fg
                  : colors.primary
              }
            />
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              {shipment.deliveryPhotoName
                ? `Photo attached: ${shipment.deliveryPhotoName}`
                : 'Upload photo of received goods at destination'}
            </Text>
            {!shipment.deliveryPhotoName && (
              <M3Button
                label="Attach photo of goods"
                variant="tonal"
                onPress={() => attachDeliveryPhoto('IMG_KL_BOUTIQUE_0412.jpg')}
              />
            )}
          </View>

          {!receiptCheck.allowed && shipment.state !== 'DELIVERED_PAID_OUT' && (
            <View
              style={[
                styles.statusBanner,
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
                {receiptCheck.reason}
              </Text>
            </View>
          )}

          {shipment.state === 'DELIVERED_PAID_OUT' ? (
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor: LatitudeTokens.status.delivered.bg,
                  borderColor: LatitudeTokens.status.delivered.border,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={LatitudeTokens.status.delivered.fg}
              />
              <Text
                style={[
                  M3Typography.titleSmall,
                  { color: LatitudeTokens.status.delivered.fg, flex: 1 },
                ]}
              >
                Receipt confirmed — Exporter payout triggered!
              </Text>
            </View>
          ) : (
            <M3Button
              label="Confirm receipt"
              onPress={confirmReceipt}
              disabled={!receiptCheck.allowed}
            />
          )}
        </M3Card>
      </ScreenShell>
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
    gap: 8,
    flexWrap: 'wrap',
  },
  titleBlock: {
    flex: 1,
    minWidth: 160,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  rbacPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
    flexShrink: 0,
  },
  themeBtn: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  flex1: {
    flex: 1,
    minWidth: 0,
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
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: M3Shape.cornerFull,
  },
  spaciousLine: {
    minHeight: LatitudeTokens.density.spaciousRowHeight - 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  docsHeader: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 4,
  },
  docItem: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  photoBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
});
