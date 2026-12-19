import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppTopBar } from '../../src/components/AppTopBar';
import { BottomSheetModal } from '../../src/components/BottomSheetModal';
import { MiniBarChart } from '../../src/components/charts';
import { DataTable, DataTableColumn } from '../../src/components/DataTable';
import { ExceptionCallout } from '../../src/components/ExceptionCallout';
import { MetricTile } from '../../src/components/MetricTile';
import { NavigationRail, RailItem } from '../../src/components/NavigationRail';
import { PremiumButton } from '../../src/components/PremiumButton';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { round2 } from '../../src/domain/calculations';
import {
  AdminShipmentView,
  ConsolidatorApplicant,
  PricingRule,
} from '../../src/domain/types';
import { useAdminStore } from '../../src/state/AdminStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type AdminSection =
  | 'overview'
  | 'approvals'
  | 'pricing'
  | 'disputes'
  | 'customs'
  | 'reports';

const UTILISATION_DATA = [
  { label: 'BTM→PGU', value: 58, displayValue: '58%', color: LatitudeTokens.containerFill.low },
  { label: 'JKT→PKG', value: 91, displayValue: '91%', color: LatitudeTokens.containerFill.nearFull },
  { label: 'SUB→PKG', value: 79, displayValue: '79%', color: LatitudeTokens.containerFill.optimal },
];

export default function PlatformAdminDesktopScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const { colors, statusPalette, fonts } = useM3Theme();
  const { showToast } = useToast();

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

  const [section, setSection] = useState<AdminSection>('overview');
  const [railExpanded, setRailExpanded] = useState(width >= 1280);
  const [selectedApplicant, setSelectedApplicant] = useState<ConsolidatorApplicant | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string>(pricingRules[0].id);
  const [rateDraft, setRateDraft] = useState<string>(String(pricingRules[0].ratePerCbmMYR));
  const [commDraft, setCommDraft] = useState<string>(String(pricingRules[0].commissionPct));
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState(
    'Verified CFS scan photo; adjusted invoice differential with exporter.'
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const openDisputesCount = useMemo(
    () => disputes.filter((d) => d.status === 'OPEN').length,
    [disputes]
  );

  const activeRule: PricingRule = useMemo(
    () => pricingRules.find((r) => r.id === selectedRuleId) ?? pricingRules[0],
    [pricingRules, selectedRuleId]
  );

  const selectRule = (rule: PricingRule) => {
    setSelectedRuleId(rule.id);
    setRateDraft(String(rule.ratePerCbmMYR));
    setCommDraft(String(rule.commissionPct));
    setPricingError(null);
  };

  const simRate = parseFloat(rateDraft) || activeRule.ratePerCbmMYR;
  const simComm = parseFloat(commDraft) || activeRule.commissionPct;
  const simFreight = round2(1.2 * simRate);
  const simPlatformFee = round2(simFreight * (simComm / 100));
  const simConsolidatorNet = round2(simFreight - simPlatformFee);

  const railItems: RailItem<AdminSection>[] = [
    { key: 'overview', label: 'Overview', icon: 'grid-outline', activeIcon: 'grid' },
    {
      key: 'approvals',
      label: 'Approvals',
      icon: 'business-outline',
      activeIcon: 'business',
      badgeCount: pendingConsolidatorsCount,
      badgeTone: 'customsPending',
    },
    { key: 'pricing', label: 'Pricing Rules', icon: 'pricetags-outline', activeIcon: 'pricetags' },
    {
      key: 'disputes',
      label: 'Disputes',
      icon: 'scale-outline',
      activeIcon: 'scale',
      badgeCount: openDisputesCount,
      badgeTone: 'disputed',
    },
    { key: 'customs', label: 'Customs Audit', icon: 'lock-closed-outline', activeIcon: 'lock-closed' },
    { key: 'reports', label: 'Reports', icon: 'bar-chart-outline', activeIcon: 'bar-chart' },
  ];

  const handleSaveRule = () => {
    const nextRate = parseFloat(rateDraft);
    const nextComm = parseFloat(commDraft);
    if (!Number.isFinite(nextRate) || !Number.isFinite(nextComm)) {
      setPricingError('Enter valid numeric values for rate and commission.');
      return;
    }
    const res = savePricingRule(activeRule.id, nextRate, nextComm);
    if (!res.ok) {
      setPricingError(res.error ?? 'Pricing rule outside allowed bounds.');
      return;
    }
    setPricingError(null);
    showToast({
      tone: 'success',
      title: `Pricing Saved · ${activeRule.corridor}`,
      description: `MYR ${nextRate.toFixed(2)}/CBM · ${nextComm.toFixed(1)}% platform fee.`,
    });
  };

  const handleResolveDispute = () => {
    const res = resolveAdminDispute(selectedDispute.id, resolutionNote);
    if (!res.ok) {
      showToast({
        tone: 'error',
        title: 'Resolution Blocked',
        description: res.error ?? 'Enter a resolution note before closing.',
      });
      return;
    }
    showToast({
      tone: 'success',
      title: `Dispute Resolved · ${selectedDispute.id}`,
      description: `Cargo ${selectedDispute.shipmentId} automatically re-masked in oversight table.`,
    });
  };

  const handleExportReport = () => {
    exportMonthlyReport();
    setReportModalOpen(true);
    showToast({
      tone: 'success',
      title: 'Monthly Report Generated',
      description: 'CSV preview ready for download.',
    });
  };

  const shipmentColumns: DataTableColumn<AdminShipmentView>[] = [
    {
      key: 'id',
      label: 'Shipment ID',
      minWidth: 132,
      render: (r) => (
        <Text style={[M3Typography.monoSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
          {r.id}
        </Text>
      ),
    },
    {
      key: 'corridor',
      label: 'Corridor',
      minWidth: 150,
      flex: 1.2,
      render: (r) => (
        <Text numberOfLines={1} style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
          {r.corridor}
        </Text>
      ),
    },
    {
      key: 'commodity',
      label: 'Cargo Detail',
      minWidth: 190,
      flex: 1.5,
      render: (r) => {
        const isMasked = r.commodity.includes('MASKED');
        return isMasked ? (
          <View style={[styles.maskedBadge, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
            <Ionicons name="lock-closed" size={11} color={colors.onSurfaceVariant} />
            <Text
              numberOfLines={1}
              style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}
            >
              MASKED
            </Text>
          </View>
        ) : (
          <Text numberOfLines={1} style={[M3Typography.bodySmall, { color: colors.error, fontFamily: fonts.sansSemiBold }]}>
            {r.commodity}
          </Text>
        );
      },
    },
    {
      key: 'cbm',
      label: 'Decl / Meas CBM',
      minWidth: 130,
      align: 'right',
      render: (r) => (
        <Text style={[M3Typography.monoSmall, M3Typography.tabularNums, { color: r.declaredCbm === null ? colors.onSurfaceVariant : colors.onSurface, fontFamily: fonts.monoMedium }]}>
          {r.declaredCbm === null ? '— / —' : `${r.declaredCbm.toFixed(2)} / ${(r.measuredCbm ?? r.declaredCbm).toFixed(2)}`}
        </Text>
      ),
    },
    {
      key: 'dispute',
      label: 'Dispute',
      minWidth: 148,
      align: 'center',
      render: (r) => (
        <StatusPill
          label={r.disputeStatus === 'OPEN' ? 'Unmasked · Open' : 'Protected'}
          tone={r.disputeStatus === 'OPEN' ? 'disputed' : 'booked'}
        />
      ),
    },
    {
      key: 'customs',
      label: 'Customs',
      minWidth: 148,
      align: 'right',
      render: (r) => <StatusPill state={r.state} />,
    },
  ];

  const applicantColumns: DataTableColumn<ConsolidatorApplicant>[] = [
    {
      key: 'company',
      label: 'Company',
      minWidth: 180,
      flex: 1.4,
      render: (a) => (
        <Text style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
          {a.companyName}
        </Text>
      ),
    },
    {
      key: 'hub',
      label: 'Hub',
      minWidth: 130,
      render: (a) => (
        <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
          {a.hub}
        </Text>
      ),
    },
    {
      key: 'license',
      label: 'License Code',
      minWidth: 140,
      render: (a) => (
        <Text style={[M3Typography.monoSmall, M3Typography.tabularNums, { color: colors.primary, fontFamily: fonts.monoMedium }]}>
          {a.licenseCode}
        </Text>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      minWidth: 110,
      align: 'right',
      render: (a) => (
        <StatusPill
          label={a.status}
          tone={a.status === 'APPROVED' ? 'delivered' : a.status === 'REJECTED' ? 'disputed' : 'customsPending'}
        />
      ),
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="ADMIN"
        title="Operations Command Center"
        subtitle={`${kpis.shipmentsCount} shipments · ${openDisputesCount} open disputes · ${pendingConsolidatorsCount} approvals`}
        showThemeToggle
        rightSlot={
          width >= 720 ? (
            <PremiumButton
              label="Export Report"
              size="sm"
              variant="tonal"
              icon="download-outline"
              onPress={handleExportReport}
            />
          ) : undefined
        }
      />

      {!isDesktop ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.mobileTabs, { backgroundColor: colors.surface, borderBottomColor: colors.outlineVariant }]}
        >
          {railItems.map((it) => {
            const active = section === it.key;
            return (
              <Pressable
                key={it.key}
                onPress={() => setSection(it.key)}
                style={[
                  styles.mobileTabChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceContainerLow,
                    borderColor: active ? colors.primary : colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[M3Typography.labelMedium, { color: active ? colors.onPrimary : colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                  {it.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.body}>
        {isDesktop ? (
          <NavigationRail
            items={railItems}
            activeKey={section}
            onSelect={setSection}
            expanded={railExpanded}
            onToggleExpand={() => setRailExpanded((v) => !v)}
          />
        ) : null}

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          {/* Exception-First Operational Banner */}
          <ExceptionCallout
            severity={openDisputesCount > 0 ? 'warning' : 'info'}
            compact
            title={`Quiet Route: ${kpis.quietRoute} at ${kpis.utilisationPct}% utilisation`}
            metricBadge={`${openDisputesCount} Open Disputes`}
            description={`${pendingConsolidatorsCount} consolidator applicants awaiting review. Review pricing or open dispute queue below.`}
            actionLabel={section === 'disputes' ? undefined : 'Open Disputes'}
            onPressAction={section === 'disputes' ? undefined : () => setSection('disputes')}
          />

          {/* OVERVIEW */}
          {section === 'overview' ? (
            <View style={{ gap: 14 }}>
              <View style={styles.kpiGrid}>
                <MetricTile
                  label="Avg Utilisation"
                  value={`${kpis.utilisationPct}%`}
                  delta="-6% vs target"
                  deltaTone="customsPending"
                  subtitle={kpis.quietRoute}
                  sparklineData={[64, 62, 60, 59, 57, 58]}
                />
                <MetricTile
                  label="Monthly Shipments"
                  value={String(kpis.shipmentsCount)}
                  delta="+18%"
                  deltaTone="delivered"
                  subtitle="Active corridors"
                  sparklineData={[98, 108, 114, 126, 134, 143]}
                />
                <MetricTile
                  label="Platform Revenue"
                  value={`MYR ${(kpis.revenueMYR / 1000).toFixed(0)}k`}
                  delta="+14%"
                  deltaTone="atCfs"
                  subtitle={`MYR ${kpis.revenueMYR.toLocaleString('en-US')}`}
                  sparklineData={[26, 29, 31, 33, 35, 38]}
                  mono
                />
                <MetricTile
                  label="Open Disputes"
                  value={String(openDisputesCount)}
                  delta={openDisputesCount > 0 ? 'Action' : 'Clear'}
                  deltaTone={openDisputesCount > 0 ? 'disputed' : 'delivered'}
                  subtitle="Masked unless open"
                  sparklineData={[4, 3, 5, 4, 3, openDisputesCount]}
                />
              </View>

              <SurfaceCard variant="elevated" padding={16} gap={12}>
                <View style={styles.cardHead}>
                  <View style={{ gap: 2 }}>
                    <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                      20GP Corridor Utilisation
                    </Text>
                    <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                      Target optimal zone: 60%–90% · Ready to seal: ≥91%
                    </Text>
                  </View>
                  <PremiumButton
                    label="Adjust Pricing"
                    size="sm"
                    variant="outlined"
                    onPress={() => setSection('pricing')}
                  />
                </View>
                <MiniBarChart data={UTILISATION_DATA} height={150} />
              </SurfaceCard>

              <SurfaceCard variant="elevated" padding={16} gap={12}>
                <View style={styles.cardHead}>
                  <View style={{ gap: 2 }}>
                    <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                      Shipment Privacy Oversight
                    </Text>
                    <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                      Cargo details stay masked unless a formal dispute is open. Customs records are read-only.
                    </Text>
                  </View>
                </View>
                <DataTable
                  columns={shipmentColumns}
                  rows={shipments}
                  rowKey={(r) => r.id}
                  pinAccent={(r) => (r.disputeStatus === 'OPEN' ? LatitudeTokens.statusDot.disputed : undefined)}
                  density="compact"
                  minTableWidth={900}
                />
              </SurfaceCard>
            </View>
          ) : null}

          {/* APPROVALS */}
          {section === 'approvals' ? (
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <View style={styles.cardHead}>
                <View style={{ gap: 2 }}>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                    Consolidator Approvals
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Click any applicant row to review license credentials and approve or reject.
                  </Text>
                </View>
                <StatusPill label={`${pendingConsolidatorsCount} Pending`} tone="customsPending" />
              </View>
              <DataTable
                columns={applicantColumns}
                rows={consolidators}
                rowKey={(a) => a.id}
                onSelectRow={(a) => setSelectedApplicant(a)}
                pinAccent={(a) => (a.status === 'PENDING' ? LatitudeTokens.statusDot.customsPending : undefined)}
                density="compact"
                minTableWidth={580}
              />
            </SurfaceCard>
          ) : null}

          {/* MULTI-CORRIDOR PRICING & LIVE SIMULATOR */}
          {section === 'pricing' ? (
            <View style={{ gap: 14 }}>
              <SurfaceCard variant="elevated" padding={16} gap={14}>
                <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                  Corridor Pricing & Commission Matrix
                </Text>

                {/* Select ANY corridor */}
                <View style={styles.corridorTabs}>
                  {pricingRules.map((rule) => {
                    const active = rule.id === activeRule.id;
                    return (
                      <Pressable
                        key={rule.id}
                        onPress={() => selectRule(rule)}
                        style={[
                          styles.corridorTab,
                          webStyle({ cursor: 'pointer' }),
                          {
                            backgroundColor: active ? colors.primaryContainer : colors.surfaceContainerLow,
                            borderColor: active ? colors.primary : colors.outlineVariant,
                          },
                        ]}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={[M3Typography.titleSmall, { color: active ? colors.onPrimaryContainer : colors.onSurface, fontFamily: fonts.sansBold }]}>
                            {rule.corridor}
                          </Text>
                          {rule.isQuietRoute ? <StatusPill label="Quiet" tone="customsPending" /> : null}
                        </View>
                        <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
                          MYR {rule.ratePerCbmMYR.toFixed(2)}/CBM · {rule.commissionPct.toFixed(1)}% fee
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={width >= 760 ? styles.splitPane : styles.stackPane}>
                  <View style={[styles.editorCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                    <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansBold }]}>
                      Edit {activeRule.corridor}
                    </Text>
                    <View style={styles.inputRow}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                          Rate / CBM (MYR ≥ 50)
                        </Text>
                        <TextInput
                          keyboardType="numeric"
                          value={rateDraft}
                          onChangeText={setRateDraft}
                          style={[
                            styles.numInput,
                            M3Typography.tabularNums,
                            {
                              color: colors.onSurface,
                              backgroundColor: colors.surfaceContainerLowest,
                              borderColor: colors.outline,
                              fontFamily: fonts.monoSemiBold,
                            },
                          ]}
                        />
                      </View>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                          Commission % (2–25%)
                        </Text>
                        <TextInput
                          keyboardType="numeric"
                          value={commDraft}
                          onChangeText={setCommDraft}
                          style={[
                            styles.numInput,
                            M3Typography.tabularNums,
                            {
                              color: colors.onSurface,
                              backgroundColor: colors.surfaceContainerLowest,
                              borderColor: colors.outline,
                              fontFamily: fonts.monoSemiBold,
                            },
                          ]}
                        />
                      </View>
                    </View>
                    {pricingError ? (
                      <Text style={[M3Typography.bodySmall, { color: colors.error, fontFamily: fonts.sansMedium }]}>
                        {pricingError}
                      </Text>
                    ) : null}
                    <PremiumButton label="Save Pricing Rule" icon="save-outline" onPress={handleSaveRule} />
                  </View>

                  {/* Live What-If Simulator */}
                  <View style={[styles.editorCard, { backgroundColor: statusPalette.atCfs.bg, borderColor: statusPalette.atCfs.border }]}>
                    <Text style={[M3Typography.labelSmall, { color: statusPalette.atCfs.fg, fontFamily: fonts.sansBold, letterSpacing: 0.6 }]}>
                      LIVE WHAT-IF SIMULATOR (1.20 CBM)
                    </Text>
                    {[
                      ['Exporter Freight', `MYR ${simFreight.toFixed(2)}`],
                      [`Platform Fee (${simComm.toFixed(1)}%)`, `MYR ${simPlatformFee.toFixed(2)}`],
                      ['Consolidator Net', `MYR ${simConsolidatorNet.toFixed(2)}`],
                    ].map(([k, v]) => (
                      <View key={k} style={styles.simRow}>
                        <Text style={[M3Typography.bodyMedium, { color: statusPalette.atCfs.fg, fontFamily: fonts.sansMedium }]}>
                          {k}
                        </Text>
                        <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: statusPalette.atCfs.fg, fontFamily: fonts.monoSemiBold }]}>
                          {v}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </SurfaceCard>
            </View>
          ) : null}

          {/* DISPUTE RESOLUTION SPLIT-VIEW + PRIVACY SHIELD */}
          {section === 'disputes' ? (
            <View style={{ gap: 14 }}>
              <SurfaceCard variant="elevated" padding={16} gap={14}>
                <View style={styles.cardHead}>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                    Dispute Resolution Split-View
                  </Text>
                  <StatusPill label={`${openDisputesCount} Open`} tone={openDisputesCount > 0 ? 'disputed' : 'delivered'} />
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {disputes.map((d) => {
                    const active = d.id === selectedDispute.id;
                    return (
                      <Pressable
                        key={d.id}
                        onPress={() => selectDispute(d.id)}
                        style={[
                          styles.disputeChip,
                          webStyle({ cursor: 'pointer' }),
                          {
                            backgroundColor: active ? colors.primary : colors.surfaceContainerLow,
                            borderColor: active ? colors.primary : colors.outlineVariant,
                          },
                        ]}
                      >
                        <Text style={[M3Typography.monoSmall, { color: active ? colors.onPrimary : colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                          {d.id}
                        </Text>
                        <Text style={[M3Typography.labelSmall, { color: active ? '#7AEBFF' : colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                          {d.status}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Privacy-Shield Banner */}
                <ExceptionCallout
                  severity={selectedDispute.status === 'OPEN' ? 'warning' : 'info'}
                  compact
                  title={
                    selectedDispute.status === 'OPEN'
                      ? `Privacy Shield Temporarily Lifted · ${selectedDispute.shipmentId}`
                      : `Cargo Re-Masked · ${selectedDispute.shipmentId}`
                  }
                  metricBadge={selectedDispute.deltaLabel}
                  description={
                    selectedDispute.status === 'OPEN'
                      ? 'Cargo details are visible strictly during open dispute review and will automatically re-mask once resolved.'
                      : 'This dispute is closed. Cargo volume and commodity are protected in oversight tables.'
                  }
                />

                {/* Side-by-Side Comparison */}
                <View style={width >= 760 ? styles.splitPane : styles.stackPane}>
                  <View style={[styles.sideCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                    <Text style={[M3Typography.labelSmall, { color: colors.primary, fontFamily: fonts.sansBold, letterSpacing: 0.5 }]}>
                      EXPORTER CLAIM
                    </Text>
                    <Text style={[M3Typography.bodyMedium, { color: colors.onSurface, fontFamily: fonts.sansRegular }]}>
                      {selectedDispute.exporterClaim}
                    </Text>
                  </View>
                  <View style={[styles.sideCard, { backgroundColor: statusPalette.mismatchAlert.bg, borderColor: statusPalette.mismatchAlert.border }]}>
                    <Text style={[M3Typography.labelSmall, { color: statusPalette.mismatchAlert.fg, fontFamily: fonts.sansBold, letterSpacing: 0.5 }]}>
                      WAREHOUSE CFS PROOF
                    </Text>
                    <Text style={[M3Typography.bodyMedium, { color: statusPalette.mismatchAlert.fg, fontFamily: fonts.sansRegular }]}>
                      {selectedDispute.warehouseProof}
                    </Text>
                  </View>
                </View>

                {selectedDispute.status === 'OPEN' ? (
                  <View style={{ gap: 10 }}>
                    <TextInput
                      value={resolutionNote}
                      onChangeText={setResolutionNote}
                      multiline
                      placeholder="Enter formal resolution decision…"
                      placeholderTextColor={colors.onSurfaceVariant}
                      style={[
                        styles.noteInput,
                        {
                          color: colors.onSurface,
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                          fontFamily: fonts.sansRegular,
                        },
                      ]}
                    />
                    <PremiumButton
                      label="Resolve & Re-Mask Cargo"
                      icon="shield-checkmark-outline"
                      onPress={handleResolveDispute}
                    />
                  </View>
                ) : null}
              </SurfaceCard>
            </View>
          ) : null}

          {/* READ-ONLY CUSTOMS AUDIT VIEWER */}
          {section === 'customs' ? (
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <View style={[styles.lockBanner, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outline }]}>
                <Ionicons name="lock-closed" size={20} color={colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansBold }]}>
                    Audit Integrity · Strictly Read-Only
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Filed CEISA 4.0 and uCustoms declarations cannot be altered by Platform Admin accounts.
                  </Text>
                </View>
                <StatusPill label="Read-Only" tone="booked" />
              </View>

              <DataTable
                columns={shipmentColumns}
                rows={shipments}
                rowKey={(r) => r.id}
                density="compact"
                minTableWidth={900}
              />
            </SurfaceCard>
          ) : null}

          {/* REPORTS */}
          {section === 'reports' ? (
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <View style={styles.cardHead}>
                <View style={{ gap: 2 }}>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                    Executive Monthly Reports
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Export utilisation, revenue, and open dispute snapshots in CSV format.
                  </Text>
                </View>
                <PremiumButton
                  label="Generate Report"
                  icon="download-outline"
                  onPress={handleExportReport}
                />
              </View>

              {lastReport ? (
                <View style={[styles.csvBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                  <Text style={[M3Typography.labelSmall, { color: colors.secondary, fontFamily: fonts.monoSemiBold }]}>
                    Generated {lastReport.generatedAt}
                  </Text>
                  {lastReport.csvRows.map((row, idx) => (
                    <Text
                      key={`${row}-${idx}`}
                      style={[M3Typography.monoSmall, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}
                    >
                      {row}
                    </Text>
                  ))}
                </View>
              ) : (
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                  Click “Generate Report” to build the latest CSV summary.
                </Text>
              )}
            </SurfaceCard>
          ) : null}
        </ScrollView>
      </View>

      {/* Consolidator Applicant Vetting Drawer */}
      <BottomSheetModal
        visible={selectedApplicant !== null}
        onClose={() => setSelectedApplicant(null)}
        title={selectedApplicant?.companyName ?? 'Applicant Review'}
        subtitle={selectedApplicant ? `${selectedApplicant.hub} · ${selectedApplicant.licenseCode}` : undefined}
        footer={
          selectedApplicant?.status === 'PENDING' ? (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PremiumButton
                label="Reject"
                variant="danger"
                onPress={() => {
                  rejectApplicant(selectedApplicant.id);
                  setSelectedApplicant(null);
                  showToast({ tone: 'warning', title: 'Applicant Rejected', description: selectedApplicant.companyName });
                }}
                style={{ flex: 1 }}
              />
              <PremiumButton
                label="Approve Consolidator"
                icon="checkmark-circle"
                onPress={() => {
                  approveApplicant(selectedApplicant.id);
                  setSelectedApplicant(null);
                  showToast({ tone: 'success', title: 'Consolidator Approved', description: selectedApplicant.companyName });
                }}
                style={{ flex: 1.6 }}
              />
            </View>
          ) : (
            <PremiumButton label="Close" variant="outlined" onPress={() => setSelectedApplicant(null)} />
          )
        }
      >
        {selectedApplicant ? (
          <View style={{ gap: 10 }}>
            {[
              ['Application ID', selectedApplicant.id],
              ['Gateway Hub', selectedApplicant.hub],
              ['License Code', selectedApplicant.licenseCode],
              ['Current Status', selectedApplicant.status],
            ].map(([k, v]) => (
              <View key={k} style={styles.simRow}>
                <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>{k}</Text>
                <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </BottomSheetModal>

      {/* Report Preview Modal */}
      <BottomSheetModal
        visible={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Monthly Report Preview"
        subtitle={lastReport ? `Generated ${lastReport.generatedAt}` : undefined}
        footer={<PremiumButton label="Done" onPress={() => setReportModalOpen(false)} />}
      >
        {lastReport ? (
          <View style={[styles.csvBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
            {lastReport.csvRows.map((row, idx) => (
              <Text
                key={`${row}-${idx}`}
                style={[M3Typography.monoSmall, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}
              >
                {row}
              </Text>
            ))}
          </View>
        ) : null}
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1, flexDirection: 'row' },
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  mobileTabs: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: 1,
  },
  mobileTabChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  maskedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  corridorTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  corridorTab: {
    flex: 1,
    minWidth: 220,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  splitPane: {
    flexDirection: 'row',
    gap: 12,
  },
  stackPane: {
    gap: 12,
  },
  editorCard: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  numInput: {
    minHeight: 42,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  simRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  disputeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sideCard: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  noteInput: {
    minHeight: 72,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  csvBox: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
});
