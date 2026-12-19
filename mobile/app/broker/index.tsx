import React, { useEffect, useMemo, useState } from 'react';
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
import { DataTable, DataTableColumn } from '../../src/components/DataTable';
import { ExceptionCallout } from '../../src/components/ExceptionCallout';
import { NavigationRail, RailItem } from '../../src/components/NavigationRail';
import { PremiumButton } from '../../src/components/PremiumButton';
import { StatusPill } from '../../src/components/StatusPill';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { isValidHsCode } from '../../src/domain/broker';
import { BrokerShipmentView } from '../../src/domain/types';
import { useBrokerStore } from '../../src/state/BrokerStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type BrokerSection = 'queue' | 'workbench' | 'filing' | 'audit';
type CaseFilter = 'ALL' | 'FLAGGED' | 'MISSING' | 'READY' | 'CLEARED';

const HS_SUGGESTIONS = [
  { code: '6208.21', label: 'Cotton Batik Apparel', atiga: '0% ATIGA' },
  { code: '5208.32', label: 'Dyed Indigo Cotton Fabric', atiga: '0% ATIGA' },
  { code: '6214.90', label: 'Handwoven Scarves', atiga: '0% ATIGA' },
];

export default function CustomsBrokerDesktopScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const { colors, statusPalette, fonts } = useM3Theme();
  const { showToast } = useToast();

  const {
    cases,
    selectedCase,
    selectCase,
    auditLog,
    submissionCheck,
    applyHsCorrection,
    submitCaseToCeisa,
  } = useBrokerStore();

  const [section, setSection] = useState<BrokerSection>('queue');
  const [railExpanded, setRailExpanded] = useState(width >= 1280);
  const [caseFilter, setCaseFilter] = useState<CaseFilter>('ALL');
  const [search, setSearch] = useState('');
  const [hsDraft, setHsDraft] = useState(selectedCase.hsCode);
  const [hsError, setHsError] = useState<string | null>(null);
  const [filingModalOpen, setFilingModalOpen] = useState(false);
  const [auditScope, setAuditScope] = useState<'selected' | 'all'>('selected');

  useEffect(() => {
    setHsDraft(selectedCase.hsFlagged ? '6208.21' : selectedCase.hsCode);
    setHsError(null);
  }, [selectedCase.id, selectedCase.hsFlagged, selectedCase.hsCode]);

  const counts = useMemo(() => {
    return {
      ALL: cases.length,
      FLAGGED: cases.filter((c) => c.hsFlagged || c.state === 'HS_FLAGGED').length,
      MISSING: cases.filter((c) => c.documents.some((d) => d.status === 'Required')).length,
      READY: cases.filter(
        (c) =>
          c.state !== 'CUSTOMS_CLEARED' &&
          !c.hsFlagged &&
          !c.documents.some((d) => d.status === 'Required')
      ).length,
      CLEARED: cases.filter((c) => c.state === 'CUSTOMS_CLEARED').length,
    };
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cases.filter((c) => {
      const hasMissing = c.documents.some((d) => d.status === 'Required');
      if (caseFilter === 'FLAGGED' && !(c.hsFlagged || c.state === 'HS_FLAGGED')) return false;
      if (caseFilter === 'MISSING' && !hasMissing) return false;
      if (
        caseFilter === 'READY' &&
        (c.state === 'CUSTOMS_CLEARED' || c.hsFlagged || hasMissing)
      ) {
        return false;
      }
      if (caseFilter === 'CLEARED' && c.state !== 'CUSTOMS_CLEARED') return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.commodity.toLowerCase().includes(q) ||
        c.hsCode.toLowerCase().includes(q) ||
        c.exporterName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const aScore = a.hsFlagged ? 2 : a.documents.some((d) => d.status === 'Required') ? 1 : 0;
      const bScore = b.hsFlagged ? 2 : b.documents.some((d) => d.status === 'Required') ? 1 : 0;
      return bScore - aScore;
    });
  }, [cases, caseFilter, search]);

  const caseAuditEntries = useMemo(
    () => auditLog.filter((e) => e.shipmentId === selectedCase.id),
    [auditLog, selectedCase.id]
  );

  const visibleAuditEntries = auditScope === 'selected' ? caseAuditEntries : auditLog;

  const railItems: RailItem<BrokerSection>[] = [
    {
      key: 'queue',
      label: 'Case Queue',
      icon: 'briefcase-outline',
      activeIcon: 'briefcase',
      badgeCount: counts.FLAGGED + counts.MISSING,
      badgeTone: counts.FLAGGED > 0 ? 'hsFlagged' : 'customsPending',
    },
    {
      key: 'workbench',
      label: 'Doc & HS',
      icon: 'documents-outline',
      activeIcon: 'documents',
    },
    {
      key: 'filing',
      label: 'CEISA 4.0',
      icon: 'cloud-upload-outline',
      activeIcon: 'cloud-upload',
      badgeCount: counts.READY,
      badgeTone: 'cleared',
    },
    {
      key: 'audit',
      label: 'Audit Log',
      icon: 'shield-checkmark-outline',
      activeIcon: 'shield-checkmark',
    },
  ];

  const columns: DataTableColumn<BrokerShipmentView>[] = [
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
      key: 'exporter',
      label: 'Exporter',
      minWidth: 150,
      flex: 1.3,
      render: (r) => (
        <Text numberOfLines={1} style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
          {r.exporterName}
        </Text>
      ),
    },
    {
      key: 'commodity',
      label: 'Commodity',
      minWidth: 150,
      flex: 1.3,
      render: (r) => (
        <Text numberOfLines={1} style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
          {r.commodity}
        </Text>
      ),
    },
    {
      key: 'hs',
      label: 'HS Code',
      minWidth: 100,
      render: (r) => (
        <Text
          style={[
            M3Typography.monoSmall,
            M3Typography.tabularNums,
            {
              color: r.hsFlagged ? colors.error : colors.primary,
              fontFamily: fonts.monoSemiBold,
            },
          ]}
        >
          {r.hsCode}
        </Text>
      ),
    },
    {
      key: 'corridor',
      label: 'Corridor',
      minWidth: 148,
      render: (r) => (
        <Text numberOfLines={1} style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
          {r.corridor}
        </Text>
      ),
    },
    {
      key: 'vol',
      label: 'Vol / Wt',
      minWidth: 112,
      align: 'right',
      render: (r) => (
        <Text style={[M3Typography.monoSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoMedium }]}>
          {r.declaredCbm.toFixed(2)} / {r.weightKg}kg
        </Text>
      ),
    },
    {
      key: 'docs',
      label: 'Docs',
      minWidth: 74,
      align: 'center',
      render: (r) => {
        const verified = r.documents.filter((d) => d.status === 'Verified').length;
        const missing = r.documents.some((d) => d.status === 'Required');
        return (
          <Text
            style={[
              M3Typography.monoSmall,
              M3Typography.tabularNums,
              {
                color: missing ? colors.error : LatitudeTokens.statusDot.delivered,
                fontFamily: fonts.monoSemiBold,
              },
            ]}
          >
            {verified}/{r.documents.length}
          </Text>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      minWidth: 130,
      align: 'right',
      render: (r) => <StatusPill state={r.state} />,
    },
  ];

  const handleConfirmHs = () => {
    const res = applyHsCorrection(selectedCase.id, hsDraft);
    if (!res.ok) {
      setHsError(res.error ?? 'Invalid HS code format.');
      return;
    }
    setHsError(null);
    showToast({
      tone: 'success',
      title: `HS Code Updated · ${selectedCase.id}`,
      description: `Verified as ${hsDraft.trim()} and appended to immutable audit log.`,
    });
  };

  const handleConfirmFiling = () => {
    const res = submitCaseToCeisa(selectedCase.id);
    setFilingModalOpen(false);
    if (!res.ok) {
      showToast({
        tone: 'error',
        title: 'CEISA 4.0 Filing Blocked',
        description: res.error ?? 'Resolve pending blockers first.',
      });
      return;
    }
    showToast({
      tone: 'success',
      title: `Cleared · ${res.pebNumber}`,
      description: `${selectedCase.id} filed to CEISA 4.0 & synced to uCustoms.`,
    });
  };

  const hasFormD = selectedCase.documents.some(
    (d) => d.name.toLowerCase().includes('form d') && d.status === 'Verified'
  );
  const hsValid = isValidHsCode(hsDraft) && !selectedCase.hsFlagged;
  const hasInvoice = selectedCase.documents.some(
    (d) => d.name.toLowerCase().includes('invoice') && d.status === 'Verified'
  );
  const hasPacking = selectedCase.documents.some(
    (d) => d.name.toLowerCase().includes('packing') && d.status === 'Verified'
  );

  const TriageStrip = (
    <View style={styles.triageRow}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
        {(
          [
            ['ALL', 'All Assigned', counts.ALL],
            ['FLAGGED', 'HS Flagged', counts.FLAGGED],
            ['MISSING', 'Missing Docs', counts.MISSING],
            ['READY', 'Ready to File', counts.READY],
            ['CLEARED', 'Cleared', counts.CLEARED],
          ] as [CaseFilter, string, number][]
        ).map(([k, lbl, cnt]) => {
          const active = caseFilter === k;
          return (
            <Pressable
              key={k}
              onPress={() => setCaseFilter(k)}
              style={[
                styles.kpiChip,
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
                {lbl}
              </Text>
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  {
                    color: active ? colors.onPrimary : colors.onSurfaceVariant,
                    opacity: active ? 0.85 : 1,
                    fontFamily: fonts.monoSemiBold,
                  },
                ]}
              >
                {cnt}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant },
        ]}
      >
        <Ionicons name="search-outline" size={16} color={colors.onSurfaceVariant} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search ID, HS, commodity…"
          placeholderTextColor={colors.onSurfaceVariant}
          style={[styles.searchInput, { color: colors.onSurface, fontFamily: fonts.sansRegular }]}
        />
      </View>
    </View>
  );

  const WorkbenchPanel = (
    <View style={{ gap: 14 }}>
      <SurfaceCard variant="elevated" padding={16} gap={14}>
        <View style={styles.wbHead}>
          <View style={{ flex: 1, minWidth: 200, gap: 2 }}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.6 }]}>
              DOCUMENT PACK & HS VERIFICATION
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Text style={[M3Typography.headlineSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                {selectedCase.id}
              </Text>
              <StatusPill state={selectedCase.state} size="md" />
            </View>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
              {selectedCase.exporterName} · {selectedCase.corridor} · Assigned to PPJK Sari
            </Text>
          </View>
          <PremiumButton
            label={selectedCase.state === 'CUSTOMS_CLEARED' ? 'Cleared in CEISA 4.0' : 'Submit to CEISA 4.0'}
            icon="cloud-upload-outline"
            disabled={!submissionCheck.allowed}
            onPress={() => setFilingModalOpen(true)}
          />
        </View>

        {selectedCase.hsFlagged ? (
          <ExceptionCallout
            severity="critical"
            compact
            title={`Flagged HS Code (${selectedCase.hsCode})`}
            metricBadge="BLOCKED"
            description="Confirm a valid 6- or 8-digit HS code below to unlock CEISA 4.0 export declaration filing."
          />
        ) : !submissionCheck.allowed && selectedCase.state !== 'CUSTOMS_CLEARED' ? (
          <ExceptionCallout
            severity="warning"
            compact
            title="CEISA 4.0 Pre-Flight Blocker"
            description={submissionCheck.reason ?? 'Required documents pending.'}
          />
        ) : null}

        {/* Split-Pane Commercial Invoice vs Packing List */}
        <View style={width >= 820 ? styles.splitPane : styles.stackPane}>
          {/* Left: Commercial Invoice */}
          <View
            style={[
              styles.paperCard,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.paperTop}>
              <Ionicons name="receipt-outline" size={16} color={colors.primary} />
              <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansBold, flex: 1 }]}>
                Commercial Invoice
              </Text>
              <StatusPill label={hasInvoice ? 'Verified' : 'Missing'} tone={hasInvoice ? 'delivered' : 'mismatchAlert'} />
            </View>
            <View style={[styles.paperRule, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.paperKv}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>Exporter</Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
                {selectedCase.exporterName}
              </Text>
            </View>
            <View style={styles.paperKv}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>Line Item</Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
                {selectedCase.commodity}
              </Text>
            </View>
            <View
              style={[
                styles.hsHighlightBox,
                {
                  backgroundColor: selectedCase.hsFlagged ? statusPalette.hsFlagged.bg : colors.surfaceContainerLowest,
                  borderColor: selectedCase.hsFlagged ? statusPalette.hsFlagged.border : colors.outlineVariant,
                },
              ]}
            >
              <Text style={[M3Typography.labelSmall, { color: selectedCase.hsFlagged ? statusPalette.hsFlagged.fg : colors.onSurfaceVariant }]}>
                DECLARED HS CODE
              </Text>
              <Text
                style={[
                  M3Typography.monoLarge,
                  M3Typography.tabularNums,
                  { color: selectedCase.hsFlagged ? statusPalette.hsFlagged.fg : colors.primary, fontFamily: fonts.monoSemiBold },
                ]}
              >
                {selectedCase.hsCode}
              </Text>
            </View>
          </View>

          {/* Right: Packing List */}
          <View
            style={[
              styles.paperCard,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.paperTop}>
              <Ionicons name="layers-outline" size={16} color={colors.secondary} />
              <Text style={[M3Typography.labelLarge, { color: colors.onSurface, fontFamily: fonts.sansBold, flex: 1 }]}>
                Packing List
              </Text>
              <StatusPill label={hasPacking ? 'Verified' : 'Missing'} tone={hasPacking ? 'delivered' : 'mismatchAlert'} />
            </View>
            <View style={[styles.paperRule, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.paperKv}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>Volume / Weight</Text>
              <Text style={[M3Typography.bodySmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold }]}>
                {selectedCase.declaredCbm.toFixed(2)} CBM · {selectedCase.weightKg} kg
              </Text>
            </View>
            <View style={styles.paperKv}>
              <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>Destination</Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
                {selectedCase.corridor}
              </Text>
            </View>
            <View style={styles.checkRow}>
              {[
                { label: 'CBM Match', ok: true },
                { label: 'Wt Match', ok: true },
                { label: 'Form D', ok: hasFormD },
                { label: 'HS Valid', ok: !selectedCase.hsFlagged && isValidHsCode(selectedCase.hsCode) },
              ].map((chk) => (
                <View
                  key={chk.label}
                  style={[
                    styles.checkPill,
                    {
                      backgroundColor: chk.ok ? statusPalette.delivered.bg : statusPalette.customsPending.bg,
                      borderColor: chk.ok ? statusPalette.delivered.border : statusPalette.customsPending.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={chk.ok ? 'checkmark' : 'alert'}
                    size={12}
                    color={chk.ok ? statusPalette.delivered.fg : statusPalette.customsPending.fg}
                  />
                  <Text
                    style={[
                      { fontSize: 10, color: chk.ok ? statusPalette.delivered.fg : statusPalette.customsPending.fg, fontFamily: fonts.sansBold },
                    ]}
                  >
                    {chk.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Inline HS Code Editor + Tariff Impact Preview */}
        <View
          style={[
            styles.hsEditor,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={styles.hsEditorTop}>
            <View style={{ flex: 1, minWidth: 200, gap: 6 }}>
              <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansBold }]}>
                HS Code Correction
              </Text>
              <View style={styles.hsInputRow}>
                <TextInput
                  value={hsDraft}
                  onChangeText={setHsDraft}
                  editable={selectedCase.state !== 'CUSTOMS_CLEARED'}
                  placeholder="6208.21"
                  placeholderTextColor={colors.onSurfaceVariant}
                  style={[
                    styles.hsInput,
                    M3Typography.tabularNums,
                    {
                      color: colors.onSurface,
                      backgroundColor: colors.surfaceContainerLowest,
                      borderColor: hsError ? colors.error : colors.outline,
                      fontFamily: fonts.monoSemiBold,
                    },
                  ]}
                />
                <PremiumButton
                  label="Confirm HS"
                  size="sm"
                  icon="checkmark-circle-outline"
                  disabled={selectedCase.state === 'CUSTOMS_CLEARED'}
                  onPress={handleConfirmHs}
                />
              </View>
              {hsError ? (
                <Text style={[M3Typography.bodySmall, { color: colors.error, fontFamily: fonts.sansMedium }]}>
                  {hsError}
                </Text>
              ) : null}
            </View>

            <View
              style={[
                styles.tariffCard,
                { backgroundColor: statusPalette.delivered.bg, borderColor: statusPalette.delivered.border },
              ]}
            >
              <Text style={[{ fontSize: 10, color: statusPalette.delivered.fg, fontFamily: fonts.sansBold, letterSpacing: 0.5 }]}>
                TARIFF IMPACT PREVIEW
              </Text>
              <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: statusPalette.delivered.fg, fontFamily: fonts.monoSemiBold }]}>
                MFN 15% → ATIGA {hasFormD ? '0%' : '15%'}
              </Text>
              <Text style={[M3Typography.bodySmall, { color: statusPalette.delivered.fg, opacity: 0.88 }]}>
                {hasFormD ? 'Form D attached — preferential 0% active' : 'Upload Form D to unlock 0% duty'}
              </Text>
            </View>
          </View>

          <View style={styles.suggestionRow}>
            {HS_SUGGESTIONS.map((s) => (
              <Pressable
                key={s.code}
                disabled={selectedCase.state === 'CUSTOMS_CLEARED'}
                onPress={() => setHsDraft(s.code)}
                style={[
                  styles.sugChip,
                  webStyle({ cursor: 'pointer' }),
                  {
                    backgroundColor: hsDraft === s.code ? colors.secondaryContainer : colors.surfaceContainerLowest,
                    borderColor: hsDraft === s.code ? colors.secondary : colors.outlineVariant,
                  },
                ]}
              >
                <Text style={[M3Typography.monoSmall, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
                  {s.code}
                </Text>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </SurfaceCard>

      {/* Scoped Audit Trail for Selected Case */}
      <SurfaceCard variant="elevated" padding={16} gap={10}>
        <View style={styles.paneHead}>
          <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
            Immutable Audit Log · {selectedCase.id}
          </Text>
          <StatusPill label={`${caseAuditEntries.length} events`} tone="booked" />
        </View>
        {caseAuditEntries.length === 0 ? (
          <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
            No audit events recorded for {selectedCase.id} yet. Corrections and CEISA filings append frozen records automatically.
          </Text>
        ) : (
          caseAuditEntries.map((entry) => (
            <View
              key={entry.id}
              style={[
                styles.auditRow,
                { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
              ]}
            >
              <Ionicons name="lock-closed" size={14} color={colors.secondary} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                  {entry.summary}
                </Text>
                <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
                  {entry.actorId} · {entry.timestamp}
                  {entry.pebNumber ? ` · ${entry.pebNumber}` : ''}
                </Text>
              </View>
            </View>
          ))
        )}
      </SurfaceCard>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="BROKER"
        title="Customs Broker Workbench"
        subtitle={`PPJK Sari · ${counts.FLAGGED} HS Flagged · ${counts.READY} Ready for CEISA 4.0`}
        showThemeToggle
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
          {section === 'queue' ? (
            <View style={{ gap: 14 }}>
              {TriageStrip}
              <DataTable
                columns={columns}
                rows={filteredCases}
                rowKey={(r) => r.id}
                selectedKey={selectedCase.id}
                onSelectRow={(r) => {
                  selectCase(r.id);
                  setSection('workbench');
                }}
                pinAccent={(r) =>
                  r.hsFlagged
                    ? LatitudeTokens.statusDot.hsFlagged
                    : r.documents.some((d) => d.status === 'Required')
                    ? LatitudeTokens.statusDot.customsPending
                    : undefined
                }
                density="compact"
                minTableWidth={920}
              />
              {WorkbenchPanel}
            </View>
          ) : null}

          {section === 'workbench' ? WorkbenchPanel : null}

          {section === 'filing' ? (
            <View style={{ gap: 14 }}>
              <SurfaceCard variant="elevated" padding={16} gap={12}>
                <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                  CEISA 4.0 & uCustoms Filing Queue
                </Text>
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                  Submit validated declarations once HS codes and mandatory Form D certificates pass pre-flight checks.
                </Text>
                <DataTable
                  columns={columns}
                  rows={cases}
                  rowKey={(r) => r.id}
                  selectedKey={selectedCase.id}
                  onSelectRow={(r) => selectCase(r.id)}
                  pinAccent={(r) => (r.hsFlagged ? LatitudeTokens.statusDot.hsFlagged : undefined)}
                  density="compact"
                  minTableWidth={920}
                />
                <PremiumButton
                  label={
                    selectedCase.state === 'CUSTOMS_CLEARED'
                      ? `${selectedCase.id} Already Cleared`
                      : `Review Pre-Flight & File ${selectedCase.id}`
                  }
                  icon="cloud-upload-outline"
                  disabled={!submissionCheck.allowed}
                  onPress={() => setFilingModalOpen(true)}
                />
              </SurfaceCard>
            </View>
          ) : null}

          {section === 'audit' ? (
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <View style={styles.paneHead}>
                <View style={{ gap: 2 }}>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                    Immutable Customs Audit Trail
                  </Text>
                  <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                    Frozen read-only compliance ledger for PEB filings and HS corrections.
                  </Text>
                </View>
                <View style={[styles.segWrap, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
                  {(
                    [
                      ['selected', `Case ${selectedCase.id.slice(-4)}`],
                      ['all', `All (${auditLog.length})`],
                    ] as const
                  ).map(([k, lbl]) => {
                    const active = auditScope === k;
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setAuditScope(k)}
                        style={[
                          styles.segBtn,
                          webStyle({ cursor: 'pointer' }),
                          active ? { backgroundColor: colors.surfaceContainerLowest } : null,
                        ]}
                      >
                        <Text style={[M3Typography.labelSmall, { color: active ? colors.onSurface : colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
                          {lbl}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              {visibleAuditEntries.length === 0 ? (
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                  No audit events match this filter yet.
                </Text>
              ) : (
                visibleAuditEntries.map((entry) => (
                  <View
                    key={entry.id}
                    style={[
                      styles.auditRow,
                      { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
                    ]}
                  >
                    <Ionicons name="lock-closed" size={16} color={colors.secondary} />
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Text style={[M3Typography.monoSmall, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
                          {entry.shipmentId}
                        </Text>
                        <StatusPill label={entry.action.replace(/_/g, ' ')} tone={entry.pebNumber ? 'cleared' : 'booked'} />
                      </View>
                      <Text style={[M3Typography.bodyMedium, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
                        {entry.summary}
                      </Text>
                      <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
                        Actor: {entry.actorId} · {entry.timestamp}
                        {entry.pebNumber ? ` · ${entry.pebNumber}` : ''}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </SurfaceCard>
          ) : null}
        </ScrollView>
      </View>

      {/* CEISA 4.0 Pre-Flight Confirmation Modal */}
      <BottomSheetModal
        visible={filingModalOpen}
        onClose={() => setFilingModalOpen(false)}
        title={`CEISA 4.0 Pre-Flight · ${selectedCase.id}`}
        subtitle="Confirm export declaration before submitting to customs"
        footer={
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <PremiumButton label="Cancel" variant="outlined" onPress={() => setFilingModalOpen(false)} style={{ flex: 1 }} />
            <PremiumButton
              label="Submit Declaration"
              icon="cloud-upload"
              disabled={!submissionCheck.allowed}
              onPress={handleConfirmFiling}
              style={{ flex: 1.6 }}
            />
          </View>
        }
      >
        <View style={{ gap: 8 }}>
          {[
            { label: `Valid HS Code (${selectedCase.hsCode})`, ok: hsValid },
            { label: 'Commercial Invoice verified', ok: hasInvoice },
            { label: 'Packing List verified', ok: hasPacking },
            { label: 'Certificate of Origin (Form D) verified', ok: hasFormD },
          ].map((chk) => (
            <View
              key={chk.label}
              style={[
                styles.preflightRow,
                {
                  backgroundColor: chk.ok ? statusPalette.delivered.bg : statusPalette.mismatchAlert.bg,
                  borderColor: chk.ok ? statusPalette.delivered.border : statusPalette.mismatchAlert.border,
                },
              ]}
            >
              <Ionicons
                name={chk.ok ? 'checkmark-circle' : 'close-circle'}
                size={18}
                color={chk.ok ? statusPalette.delivered.fg : statusPalette.mismatchAlert.fg}
              />
              <Text
                style={[
                  M3Typography.labelMedium,
                  { color: chk.ok ? statusPalette.delivered.fg : statusPalette.mismatchAlert.fg, fontFamily: fonts.sansSemiBold },
                ]}
              >
                {chk.label}
              </Text>
            </View>
          ))}
        </View>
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
  triageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  filterChips: {
    gap: 8,
  },
  kpiChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchBox: {
    minWidth: 220,
    flexGrow: 1,
    maxWidth: 320,
    minHeight: 38,
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 6,
  },
  wbHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  splitPane: {
    flexDirection: 'row',
    gap: 12,
  },
  stackPane: {
    gap: 12,
  },
  paperCard: {
    flex: 1,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  paperTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paperRule: {
    height: 1,
  },
  paperKv: {
    gap: 2,
  },
  hsHighlightBox: {
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    padding: 10,
    gap: 2,
  },
  checkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  checkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  hsEditor: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  hsEditorTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    flexWrap: 'wrap',
  },
  hsInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hsInput: {
    width: 140,
    minHeight: 40,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  tariffCard: {
    minWidth: 220,
    flex: 1,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    padding: 10,
    gap: 2,
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sugChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  paneHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  auditRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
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
  preflightRow: {
    minHeight: 44,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
