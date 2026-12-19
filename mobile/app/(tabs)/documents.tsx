import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTopBar } from '../../src/components/AppTopBar';
import { BottomSheetModal } from '../../src/components/BottomSheetModal';
import { DonutGauge } from '../../src/components/charts';
import { PremiumButton } from '../../src/components/PremiumButton';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { DocStatus, ShipmentDoc } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type DocFilter = 'All' | DocStatus;

function getDocMeta(doc: ShipmentDoc): { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string } {
  const n = doc.name.toLowerCase();
  if (n.includes('form d') || n.includes('origin')) {
    return { icon: 'ribbon-outline', color: '#B4232C', bg: 'rgba(180,35,44,0.12)' };
  }
  if (n.includes('packing')) {
    return { icon: 'layers-outline', color: '#00708C', bg: 'rgba(0,112,140,0.12)' };
  }
  return { icon: 'receipt-outline', color: '#0D2B4E', bg: 'rgba(13,43,78,0.12)' };
}

export default function DocumentsAndProfileScreen() {
  const { mode, colors, statusPalette, fonts, toggleTheme } = useM3Theme();
  const { profile, allDocuments, uploadDocument } = useExporterStore();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<DocFilter>('All');
  const [previewDoc, setPreviewDoc] = useState<ShipmentDoc | null>(null);

  const verifiedCount = allDocuments.filter((d) => d.status === 'Verified').length;
  const requiredCount = allDocuments.filter((d) => d.status === 'Required').length;
  const autoFilledCount = allDocuments.filter((d) => d.autoFilled).length;
  const readyPct = allDocuments.length > 0 ? Math.round((verifiedCount / allDocuments.length) * 100) : 100;

  const filteredDocs = useMemo(
    () => (filter === 'All' ? allDocuments : allDocuments.filter((d) => d.status === filter)),
    [allDocuments, filter]
  );

  const handleUpload = (doc: ShipmentDoc) => {
    uploadDocument(doc.id);
    if (previewDoc?.id === doc.id) {
      setPreviewDoc({ ...doc, status: 'Verified', dueDate: undefined });
    }
    showToast({
      tone: 'success',
      title: 'Document Verified',
      description: `${doc.name} for ${doc.shipmentId} is now ready for customs.`,
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="EXPORTER"
        title="Documents & Profile"
        subtitle={`${verifiedCount}/${allDocuments.length} verified`}
      />

      <ScreenShell>
        {/* Document Readiness Ring Card */}
        <SurfaceCard variant="elevated" padding={16}>
          <View style={styles.ringRow}>
            <DonutGauge
              pct={readyPct}
              size={84}
              strokeWidth={9}
              color={requiredCount > 0 ? LatitudeTokens.statusDot.customsPending : LatitudeTokens.statusDot.delivered}
              centerLabel={`${readyPct}%`}
              centerSublabel="Ready"
            />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                Export Readiness
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                {verifiedCount} verified · {autoFilledCount} auto-filled by AYU
              </Text>
              {requiredCount > 0 ? (
                <StatusPill label={`${requiredCount} Required`} tone="customsPending" />
              ) : (
                <StatusPill label="All Clear for Sailing" tone="delivered" />
              )}
            </View>
          </View>
        </SurfaceCard>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {(['All', 'Required', 'Pending', 'Verified'] as DocFilter[]).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                accessibilityRole="button"
                style={[
                  styles.filterTab,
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
                      color: active ? colors.onPrimary : colors.onSurfaceVariant,
                      fontFamily: fonts.sansSemiBold,
                    },
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Document Cards */}
        {filteredDocs.map((doc) => {
          const meta = getDocMeta(doc);
          const tone =
            doc.status === 'Verified'
              ? 'delivered'
              : doc.status === 'Required'
              ? 'mismatchAlert'
              : 'customsPending';

          return (
            <SurfaceCard key={doc.id} variant="elevated" padding={14} gap={10}>
              <View style={styles.docItemRow}>
                <View style={[styles.docIconTile, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={20} color={mode === 'dark' ? colors.onSurface : meta.color} />
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}
                  >
                    {doc.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.bodySmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}
                  >
                    {doc.shipmentId} · {doc.autoFilled ? 'Auto-filled by AYU' : doc.dueDate ?? 'Exporter upload'}
                  </Text>
                </View>
                <StatusPill label={doc.status} tone={tone} />
              </View>

              <View style={styles.docActions}>
                <PremiumButton
                  label="Preview"
                  variant="outlined"
                  size="sm"
                  icon="eye-outline"
                  onPress={() => setPreviewDoc(doc)}
                  style={{ flex: 1 }}
                />
                {doc.status === 'Required' ? (
                  <PremiumButton
                    label="Upload Document"
                    variant="filled"
                    size="sm"
                    icon="cloud-upload-outline"
                    onPress={() => handleUpload(doc)}
                    style={{ flex: 1.4 }}
                  />
                ) : null}
              </View>
            </SurfaceCard>
          );
        })}

        {/* Clean UMKM Profile & Settings Card */}
        <SurfaceCard variant="tonal" padding={16} gap={12}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={[M3Typography.titleMedium, { color: colors.onPrimary, fontFamily: fonts.displayBold }]}>
                {profile.initials}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <View style={styles.verifiedRow}>
                <Text
                  numberOfLines={1}
                  style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}
                >
                  {profile.name}
                </Text>
                <Ionicons name="checkmark-circle" size={16} color={LatitudeTokens.statusDot.delivered} />
              </View>
              <Text
                numberOfLines={1}
                style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}
              >
                {profile.businessName} · {profile.location}
              </Text>
            </View>
          </View>

          <View style={[styles.settingRow, { borderTopColor: colors.outlineVariant }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name={mode === 'dark' ? 'moon' : 'sunny-outline'} size={18} color={colors.onSurfaceVariant} />
              <Text style={[M3Typography.bodyMedium, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={mode === 'dark'}
              onValueChange={toggleTheme}
              accessibilityLabel="Dark Mode"
            />
          </View>
        </SurfaceCard>
      </ScreenShell>

      {/* Interactive Document Preview Sheet */}
      <BottomSheetModal
        visible={previewDoc !== null}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name ?? 'Document Preview'}
        subtitle={previewDoc ? `${previewDoc.shipmentId} · ${previewDoc.category.toUpperCase()}` : undefined}
        footer={
          previewDoc?.status === 'Required' ? (
            <PremiumButton
              label="Upload & Verify Document"
              icon="cloud-upload-outline"
              onPress={() => handleUpload(previewDoc)}
            />
          ) : (
            <PremiumButton label="Close Preview" variant="outlined" onPress={() => setPreviewDoc(null)} />
          )
        }
      >
        {previewDoc ? (
          <View
            style={[
              styles.paperPreview,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.paperHead}>
              <View style={{ gap: 2 }}>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.monoSemiBold }]}>
                  SMART LCL · {previewDoc.id}
                </Text>
                <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                  {previewDoc.name}
                </Text>
              </View>
              {previewDoc.autoFilled ? (
                <View style={[styles.stamp, { backgroundColor: statusPalette.atCfs.bg, borderColor: statusPalette.atCfs.border }]}>
                  <Text style={[{ fontSize: 10, color: statusPalette.atCfs.fg, fontFamily: fonts.sansBold }]}>
                    AYU AUTO-FILLED
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.paperDivider, { backgroundColor: colors.outlineVariant }]} />

            {[
              ['Exporter', `${profile.name} — ${profile.businessName}`],
              ['Shipment ID', previewDoc.shipmentId],
              ['Origin Port', 'Batam / Tanjung Priok, ID'],
              ['Tariff Basis', previewDoc.name.includes('Form D') ? 'ATIGA 0% Preferential' : 'HS 6208.21 · Textiles'],
              ['Verification', previewDoc.status],
            ].map(([k, v]) => (
              <View key={k} style={styles.paperRow}>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                  {k}
                </Text>
                <Text style={[M3Typography.labelMedium, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  docIconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docActions: {
    flexDirection: 'row',
    gap: 8,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingRow: {
    borderTopWidth: 1,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paperPreview: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  paperHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  stamp: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
  },
  paperDivider: {
    height: 1,
  },
  paperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
});
