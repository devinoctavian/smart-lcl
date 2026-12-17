import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { RoleSwitcherButton } from '../../src/components/RoleSwitcherModal';
import { StatusBadge } from '../../src/components/StatusBadge';
import { round2 } from '../../src/domain/calculations';
import { useAdminStore } from '../../src/state/AdminStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type AdminSection = 'dashboard' | 'users' | 'pricing' | 'disputes' | 'reports';

const RAIL_ITEMS: { key: AdminSection; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { key: 'users', label: 'Users', icon: 'people-outline' },
  { key: 'pricing', label: 'Pricing', icon: 'pricetag-outline' },
  { key: 'disputes', label: 'Disputes', icon: 'alert-circle-outline' },
  { key: 'reports', label: 'Reports', icon: 'bar-chart-outline' },
];

export default function PlatformAdminDesktopScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const { mode, colors, toggleTheme } = useM3Theme();

  const {
    kpis,
    consolidators,
    pendingConsolidatorsCount,
    pricingRules,
    disputes,
    selectedDispute,
    selectDispute,
    shipments,
    lastReport,
    approveApplicant,
    rejectApplicant,
    savePricingRule,
    resolveAdminDispute,
    exportMonthlyReport,
  } = useAdminStore();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const quietRule = pricingRules[0];
  const [rateDraft, setRateDraft] = useState(quietRule.ratePerCbmMYR);
  const [commissionDraft, setCommissionDraft] = useState(quietRule.commissionPct);
  const [pricingFeedback, setPricingFeedback] = useState<string | null>(null);

  const handleSavePricing = () => {
    const res = savePricingRule(quietRule.id, rateDraft, commissionDraft);
    setPricingFeedback(
      res.ok
        ? `Saved ${quietRule.corridor}: MYR ${rateDraft.toFixed(2)}/CBM · ${commissionDraft.toFixed(1)}% commission`
        : res.error ?? 'Failed to save rule.'
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      {/* Desktop Top App Bar */}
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
          <Ionicons name="analytics-outline" size={22} color={colors.primary} />
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Operations overview
          </Text>
          <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
            Smart LCL Control Tower
          </Text>
        </View>

        <View style={styles.topActions}>
          <RoleSwitcherButton currentRole="ADMIN" />
          <View style={[styles.rbacPill, { backgroundColor: colors.secondaryContainer }]}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSecondaryContainer }]}>
              Admin RBAC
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

      <View style={isDesktop ? styles.desktopShell : styles.mobileShell}>
        {/* M3 NavigationRail */}
        <View
          style={[
            isDesktop ? styles.navRail : styles.navStrip,
            {
              backgroundColor: colors.surface,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          {RAIL_ITEMS.map((item) => {
            const active = section === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setSection(item.key)}
                accessibilityRole="button"
                style={[
                  styles.railItem,
                  {
                    backgroundColor: active ? colors.primaryContainer : 'transparent',
                  },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                />
                <Text
                  style={[
                    M3Typography.labelSmall,
                    {
                      color: active
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Operations Content */}
        <ScrollView contentContainerStyle={styles.workspaceScroll}>
          {/* 1. Exception Alert + KPI Strip */}
          {(section === 'dashboard' || isDesktop) && (
            <>
              <View
                style={[
                  styles.alertBanner,
                  {
                    backgroundColor: LatitudeTokens.status.customsPending.bg,
                    borderColor: LatitudeTokens.status.customsPending.border,
                  },
                ]}
              >
                <Ionicons
                  name="warning"
                  size={20}
                  color={LatitudeTokens.status.customsPending.fg}
                />
                <Text
                  style={[
                    M3Typography.titleSmall,
                    M3Typography.tabularNums,
                    { color: LatitudeTokens.status.customsPending.fg, flex: 1 },
                  ]}
                >
                  {kpis.quietRoute} is {kpis.utilisationPct}% utilised · {pendingConsolidatorsCount}{' '}
                  consolidators awaiting approval
                </Text>
              </View>

              <View style={isDesktop ? styles.kpiRow : styles.stackGrid}>
                {[
                  ['Utilisation', `${kpis.utilisationPct}%`, 'Batam 20GP fill avg'],
                  ['Shipments', `${kpis.shipmentsCount}`, 'Active & cleared LCL'],
                  ['Revenue', `MYR ${kpis.revenueMYR.toLocaleString()}`, 'Monthly gross fee'],
                ].map(([label, val, sub]) => (
                  <View key={label} style={isDesktop ? styles.flex1 : styles.fullWidth}>
                    <M3Card>
                      <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
                        {label}
                      </Text>
                      <Text
                        style={[
                          M3Typography.headlineSmall,
                          M3Typography.tabularNums,
                          { color: colors.primary },
                        ]}
                      >
                        {val}
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                        {sub}
                      </Text>
                    </M3Card>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Middle Split Row: Consolidator Approvals + Quiet Route Pricing Rules */}
          <View style={isDesktop ? styles.twoColGrid : styles.stackGrid}>
            {(section === 'dashboard' || section === 'users' || isDesktop) && (
              <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Approve users ({pendingConsolidatorsCount} pending)
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                      Consolidators
                    </Text>
                  </View>

                  {consolidators.map((app) => {
                    const badgePalette =
                      app.status === 'APPROVED'
                        ? LatitudeTokens.status.cleared
                        : app.status === 'REJECTED'
                        ? LatitudeTokens.status.mismatchAlert
                        : LatitudeTokens.status.customsPending;

                    return (
                      <View
                        key={app.id}
                        style={[
                          styles.compactRow,
                          {
                            backgroundColor: colors.surfaceContainerLow,
                            borderColor: colors.outlineVariant,
                          },
                        ]}
                      >
                        <View style={styles.flex1}>
                          <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                            {app.companyName}
                          </Text>
                          <Text
                            style={[
                              M3Typography.bodySmall,
                              M3Typography.tabularNums,
                              { color: colors.onSurfaceVariant },
                            ]}
                          >
                            {app.hub} · {app.licenseCode}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.statusPill,
                            {
                              backgroundColor: badgePalette.bg,
                              borderColor: badgePalette.border,
                            },
                          ]}
                        >
                          <Text style={[M3Typography.labelSmall, { color: badgePalette.fg }]}>
                            {app.status === 'APPROVED'
                              ? 'Approved'
                              : app.status === 'REJECTED'
                              ? 'Rejected'
                              : 'Pending'}
                          </Text>
                        </View>

                        {app.status === 'PENDING' && (
                          <View style={styles.inlineBtns}>
                            <M3Button
                              label="Approve"
                              variant="tonal"
                              onPress={() => approveApplicant(app.id)}
                            />
                            <M3Button
                              label="Reject"
                              variant="outlined"
                              onPress={() => rejectApplicant(app.id)}
                            />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </M3Card>
              </View>
            )}

            {(section === 'dashboard' || section === 'pricing' || isDesktop) && (
              <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Pricing rules
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.secondary }]}>
                      Quiet route: {quietRule.corridor}
                    </Text>
                  </View>

                  <View style={styles.ruleControlRow}>
                    <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant }]}>
                      Freight Rate (MYR/CBM)
                    </Text>
                    <View style={styles.stepperGroup}>
                      <Pressable
                        onPress={() => setRateDraft((r) => Math.max(50, round2(r - 5)))}
                        accessibilityRole="button"
                        accessibilityLabel="Decrease freight rate"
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
                        MYR {rateDraft.toFixed(2)}
                      </Text>
                      <Pressable
                        onPress={() => setRateDraft((r) => round2(r + 5))}
                        accessibilityRole="button"
                        accessibilityLabel="Increase freight rate"
                        style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                      >
                        <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                          +
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.ruleControlRow}>
                    <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant }]}>
                      Platform Commission (%)
                    </Text>
                    <View style={styles.stepperGroup}>
                      <Pressable
                        onPress={() => setCommissionDraft((c) => Math.max(2, round2(c - 0.5)))}
                        accessibilityRole="button"
                        accessibilityLabel="Decrease commission"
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
                        {commissionDraft.toFixed(1)}%
                      </Text>
                      <Pressable
                        onPress={() => setCommissionDraft((c) => Math.min(25, round2(c + 0.5)))}
                        accessibilityRole="button"
                        accessibilityLabel="Increase commission"
                        style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                      >
                        <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                          +
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  {pricingFeedback && (
                    <Text
                      style={[
                        M3Typography.bodySmall,
                        M3Typography.tabularNums,
                        { color: LatitudeTokens.status.cleared.fg },
                      ]}
                    >
                      {pricingFeedback}
                    </Text>
                  )}

                  <M3Button label="Save Pricing Rule" onPress={handleSavePricing} />
                </M3Card>
              </View>
            )}
          </View>

          {/* Bottom Split: Disputes Split-View + Masked Cargo / Read-Only Customs Oversight */}
          {(section === 'dashboard' || section === 'disputes' || isDesktop) && (
            <View style={isDesktop ? styles.twoColGrid : styles.stackGrid}>
              <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Disputes ({disputes.filter((d) => d.status === 'OPEN').length} open)
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                      Both sides in one view
                    </Text>
                  </View>

                  <View style={styles.disputeTabs}>
                    {disputes.map((d) => {
                      const active = d.id === selectedDispute.id;
                      return (
                        <Pressable
                          key={d.id}
                          onPress={() => selectDispute(d.id)}
                          accessibilityRole="button"
                          style={[
                            styles.disputeChip,
                            {
                              backgroundColor: active
                                ? colors.primary
                                : colors.surfaceContainerLow,
                              borderColor: active ? colors.primary : colors.outlineVariant,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              M3Typography.labelSmall,
                              M3Typography.tabularNums,
                              {
                                color: active ? colors.onPrimary : colors.onSurface,
                              },
                            ]}
                          >
                            {d.shipmentId} ({d.status === 'OPEN' ? 'Open' : 'Resolved'})
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.splitSides}>
                    <View
                      style={[
                        styles.sideBox,
                        {
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      <Text style={[M3Typography.labelSmall, { color: colors.primary }]}>
                        EXPORTER SIDE
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurface }]}>
                        {selectedDispute.exporterClaim}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.sideBox,
                        {
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      <Text style={[M3Typography.labelSmall, { color: colors.primary }]}>
                        WAREHOUSE CFS PROOF
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurface }]}>
                        {selectedDispute.warehouseProof}
                      </Text>
                    </View>
                  </View>

                  {selectedDispute.status === 'RESOLVED' ? (
                    <View
                      style={[
                        styles.alertBanner,
                        {
                          backgroundColor: LatitudeTokens.status.cleared.bg,
                          borderColor: LatitudeTokens.status.cleared.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={LatitudeTokens.status.cleared.fg}
                      />
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          { color: LatitudeTokens.status.cleared.fg, flex: 1 },
                        ]}
                      >
                        Resolved: {selectedDispute.resolutionNote}
                      </Text>
                    </View>
                  ) : (
                    <M3Button
                      label="Resolve Dispute"
                      onPress={() =>
                        resolveAdminDispute(
                          selectedDispute.id,
                          `Settled ${selectedDispute.deltaLabel} variance using CFS scan proof.`
                        )
                      }
                    />
                  )}
                </M3Card>
              </View>

              <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Cargo & Customs Oversight
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                      Customs: Read-Only
                    </Text>
                  </View>

                  {shipments.map((s) => (
                    <View
                      key={s.id}
                      style={[
                        styles.compactRow,
                        {
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      <View style={styles.flex1}>
                        <Text
                          style={[
                            M3Typography.labelLarge,
                            M3Typography.tabularNums,
                            { color: colors.onSurface },
                          ]}
                        >
                          {s.id} · {s.commodity}
                        </Text>
                        <Text
                          style={[
                            M3Typography.bodySmall,
                            M3Typography.tabularNums,
                            { color: colors.onSurfaceVariant },
                          ]}
                        >
                          {s.corridor} · Customs: {s.customsReadOnly ? 'Read-Only' : 'Editable'}
                          {s.measuredCbm !== null
                            ? ` · Measured ${s.measuredCbm.toFixed(2)} CBM`
                            : ' · Cargo masked outside open dispute'}
                        </Text>
                      </View>
                      <StatusBadge state={s.state} />
                    </View>
                  ))}
                </M3Card>
              </View>
            </View>
          )}

          {/* 5. Monthly Report Export */}
          {(section === 'dashboard' || section === 'reports' || isDesktop) && (
            <M3Card>
              <View style={styles.rowBetween}>
                <View style={styles.flex1}>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                    Monthly Operations Report
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Export platform utilisation, disputes, and revenue audit pack
                  </Text>
                </View>
                <M3Button label="Export report" onPress={exportMonthlyReport} />
              </View>

              {lastReport && (
                <View
                  style={[
                    styles.alertBanner,
                    {
                      backgroundColor: LatitudeTokens.status.cleared.bg,
                      borderColor: LatitudeTokens.status.cleared.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="document-attach"
                    size={20}
                    color={LatitudeTokens.status.cleared.fg}
                  />
                  <Text
                    style={[
                      M3Typography.bodySmall,
                      M3Typography.tabularNums,
                      { color: LatitudeTokens.status.cleared.fg, flex: 1 },
                    ]}
                  >
                    CSV/PDF Ready ({lastReport.generatedAt}): Utilisation {lastReport.utilisationPct}% ·
                    Shipments {lastReport.shipmentsCount} · Revenue MYR{' '}
                    {lastReport.revenueMYR.toLocaleString()} · Open Disputes {lastReport.openDisputes}
                  </Text>
                </View>
              )}
            </M3Card>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  topTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 240,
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
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
  },
  mobileShell: {
    flex: 1,
  },
  navRail: {
    width: 96,
    borderRightWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    gap: 8,
  },
  navStrip: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    padding: 8,
    gap: 6,
    flexWrap: 'wrap',
  },
  railItem: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 4,
    flexShrink: 0,
  },
  workspaceScroll: {
    padding: 16,
    gap: 14,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  twoColGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  stackGrid: {
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  compactRow: {
    minHeight: LatitudeTokens.density.compactRowHeight + 12,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  inlineBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  ruleControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  stepperGroup: {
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
  disputeTabs: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  disputeChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    justifyContent: 'center',
  },
  splitSides: {
    gap: 8,
  },
  sideBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 10,
    gap: 4,
  },
  flex1: {
    flex: 1,
    minWidth: 0,
  },
  fullWidth: {
    width: '100%',
  },
});
