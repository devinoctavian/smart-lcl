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
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { RoleSwitcherButton } from '../../src/components/RoleSwitcherModal';
import { StatusBadge } from '../../src/components/StatusBadge';
import { useBrokerStore } from '../../src/state/BrokerStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type RailSection = 'cases' | 'documents' | 'filing' | 'audit';

const RAIL_ITEMS: { key: RailSection; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'cases', label: 'Cases', icon: 'briefcase-outline' },
  { key: 'documents', label: 'Documents', icon: 'documents-outline' },
  { key: 'filing', label: 'Filing', icon: 'cloud-upload-outline' },
  { key: 'audit', label: 'Audit trail', icon: 'list-outline' },
];

export default function CustomsBrokerDesktopScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const { mode, colors, toggleTheme } = useM3Theme();

  const {
    cases,
    selectedCase,
    selectCase,
    auditLog,
    submissionCheck,
    applyHsCorrection,
    submitCaseToCeisa,
  } = useBrokerStore();

  const [section, setSection] = useState<RailSection>('cases');
  const [hsDraft, setHsDraft] = useState(selectedCase.hsCode);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setHsDraft(selectedCase.hsFlagged ? '6208.21' : selectedCase.hsCode);
    setFeedback(null);
  }, [selectedCase.id, selectedCase.hsFlagged, selectedCase.hsCode]);

  const sortedCases = useMemo(() => {
    return [...cases].sort((a, b) => {
      const aUrgent = a.hsFlagged ? 2 : a.documents.some((d) => d.status === 'Required') ? 1 : 0;
      const bUrgent = b.hsFlagged ? 2 : b.documents.some((d) => d.status === 'Required') ? 1 : 0;
      return bUrgent - aUrgent;
    });
  }, [cases]);

  const caseAuditEntries = useMemo(
    () => auditLog.filter((e) => e.shipmentId === selectedCase.id),
    [auditLog, selectedCase.id]
  );

  const handleConfirmHs = () => {
    const res = applyHsCorrection(selectedCase.id, hsDraft);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Failed to update HS code.' });
      return;
    }
    setFeedback({ type: 'ok', text: `HS code updated to ${hsDraft.trim()} and logged.` });
  };

  const handleSubmitCeisa = () => {
    const res = submitCaseToCeisa(selectedCase.id);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'CEISA 4.0 submission blocked.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Filed to CEISA 4.0 — Status: CLEARED (${res.pebNumber}).`,
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceDim }]}>
      {/* Top App Bar */}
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
          <Ionicons name="shield-half-outline" size={22} color={colors.primary} />
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Customs filing | Case list
          </Text>
          <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
            PPJK Assigned: ppjk-sari
          </Text>
        </View>

        <View style={styles.topActions}>
          <RoleSwitcherButton currentRole="BROKER" />
          <View style={[styles.rbacPill, { backgroundColor: colors.secondaryContainer }]}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSecondaryContainer }]}>
              Broker RBAC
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
        {/* M3 NavigationRail (Desktop) or Horizontal Strip (Narrow) */}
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

        {/* Main Workspace */}
        <ScrollView contentContainerStyle={styles.workspaceScroll}>
          <View style={isDesktop ? styles.splitGrid : styles.stackGrid}>
            {/* Left Column: Dense Exception-First Case Queue */}
            {(section === 'cases' || isDesktop) && (
              <View style={isDesktop ? styles.queueCol : styles.fullWidth}>
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Assigned Cases ({cases.length})
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                      Dense 36px
                    </Text>
                  </View>

                  {sortedCases.map((c) => {
                    const active = c.id === selectedCase.id;
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => selectCase(c.id)}
                        accessibilityRole="button"
                        style={[
                          styles.compactCaseRow,
                          {
                            backgroundColor: active
                              ? colors.primaryContainer
                              : colors.surfaceContainerLow,
                            borderColor: active ? colors.primary : colors.outlineVariant,
                          },
                        ]}
                      >
                        <View style={styles.caseRowMain}>
                          <Text
                            style={[
                              M3Typography.labelLarge,
                              M3Typography.tabularNums,
                              {
                                color: active
                                  ? colors.onPrimaryContainer
                                  : colors.onSurface,
                              },
                            ]}
                          >
                            {c.id}
                          </Text>
                          <Text
                            style={[
                              M3Typography.bodySmall,
                              M3Typography.tabularNums,
                              {
                                color: active
                                  ? colors.onPrimaryContainer
                                  : colors.onSurfaceVariant,
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {c.commodity} · HS {c.hsCode} · {c.declaredCbm.toFixed(2)} CBM
                          </Text>
                        </View>
                        <StatusBadge state={c.state} />
                      </Pressable>
                    );
                  })}
                </M3Card>
              </View>
            )}

            {/* Right Column: Split Document Pack + HS Triage + CEISA 4.0 + Audit Log */}
            <View style={isDesktop ? styles.workbenchCol : styles.fullWidth}>
              {/* Case Header */}
              <M3Card>
                <View style={styles.rowBetween}>
                  <View style={styles.flex1}>
                    <Text
                      style={[
                        M3Typography.titleLarge,
                        M3Typography.tabularNums,
                        { color: colors.onSurface },
                      ]}
                    >
                      Document pack — {selectedCase.id}
                    </Text>
                    <Text
                      style={[
                        M3Typography.bodySmall,
                        M3Typography.tabularNums,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      {selectedCase.exporterName} · {selectedCase.corridor} ·{' '}
                      {selectedCase.declaredCbm.toFixed(2)} CBM / {selectedCase.weightKg} kg
                    </Text>
                  </View>
                  <StatusBadge state={selectedCase.state} />
                </View>
              </M3Card>

              {/* Split-Pane Document Comparison (Invoice vs Packing List) */}
              {(section === 'cases' || section === 'documents' || isDesktop) && (
                <View style={isDesktop ? styles.splitDocsRow : styles.stackGrid}>
                  <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                    <M3Card variant="tonal">
                      <Text style={[M3Typography.labelMedium, { color: colors.primary }]}>
                        COMMERCIAL INVOICE (AUTO-BUILT)
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurface }]}>
                        Exporter: {selectedCase.exporterName}
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurface }]}>
                        Item: {selectedCase.commodity}
                      </Text>
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          M3Typography.tabularNums,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        HS Classification: {selectedCase.hsCode}
                      </Text>
                    </M3Card>
                  </View>

                  <View style={isDesktop ? styles.flex1 : styles.fullWidth}>
                    <M3Card variant="tonal">
                      <Text style={[M3Typography.labelMedium, { color: colors.primary }]}>
                        PACKING LIST & CERTIFICATES
                      </Text>
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          M3Typography.tabularNums,
                          { color: colors.onSurface },
                        ]}
                      >
                        Gross Mass: {selectedCase.weightKg} kg · Vol:{' '}
                        {selectedCase.declaredCbm.toFixed(2)} CBM
                      </Text>
                      {selectedCase.documents.map((doc) => (
                        <Text
                          key={doc.id}
                          style={[
                            M3Typography.bodySmall,
                            {
                              color:
                                doc.status === 'Required'
                                  ? LatitudeTokens.status.mismatchAlert.fg
                                  : LatitudeTokens.status.cleared.fg,
                            },
                          ]}
                        >
                          {doc.status === 'Required' ? '!' : '✓'} {doc.name} ({doc.status})
                        </Text>
                      ))}
                    </M3Card>
                  </View>
                </View>
              )}

              {/* HS Code Triage & CEISA 4.0 Submission */}
              {(section === 'cases' || section === 'filing' || isDesktop) && (
                <M3Card>
                  {selectedCase.hsFlagged && (
                    <View
                      style={[
                        styles.alertBanner,
                        {
                          backgroundColor: LatitudeTokens.status.hsFlagged.bg,
                          borderColor: LatitudeTokens.status.hsFlagged.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name="alert-circle"
                        size={20}
                        color={LatitudeTokens.status.hsFlagged.fg}
                      />
                      <Text
                        style={[
                          M3Typography.titleSmall,
                          M3Typography.tabularNums,
                          { color: LatitudeTokens.status.hsFlagged.fg, flex: 1 },
                        ]}
                      >
                        {selectedCase.commodity} — HS code: {selectedCase.hsCode} (flagged)
                      </Text>
                    </View>
                  )}

                  <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
                    HS CODE VERIFICATION & CORRECTION
                  </Text>
                  <View style={styles.hsRow}>
                    <TextInput
                      value={hsDraft}
                      onChangeText={setHsDraft}
                      placeholder="e.g. 6208.21"
                      placeholderTextColor={colors.onSurfaceVariant}
                      editable={selectedCase.state !== 'CUSTOMS_CLEARED'}
                      style={[
                        styles.hsInput,
                        M3Typography.tabularNums,
                        {
                          color: colors.onSurface,
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    />
                    <M3Button
                      label="Confirm corrected HS"
                      variant="tonal"
                      onPress={handleConfirmHs}
                      disabled={selectedCase.state === 'CUSTOMS_CLEARED'}
                    />
                  </View>

                  {!submissionCheck.allowed && selectedCase.state !== 'CUSTOMS_CLEARED' && (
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
                        {submissionCheck.reason}
                      </Text>
                    </View>
                  )}

                  {feedback && (
                    <View
                      style={[
                        styles.alertBanner,
                        {
                          backgroundColor:
                            feedback.type === 'ok'
                              ? LatitudeTokens.status.cleared.bg
                              : LatitudeTokens.status.mismatchAlert.bg,
                          borderColor:
                            feedback.type === 'ok'
                              ? LatitudeTokens.status.cleared.border
                              : LatitudeTokens.status.mismatchAlert.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          M3Typography.tabularNums,
                          {
                            color:
                              feedback.type === 'ok'
                                ? LatitudeTokens.status.cleared.fg
                                : LatitudeTokens.status.mismatchAlert.fg,
                          },
                        ]}
                      >
                        {feedback.text}
                      </Text>
                    </View>
                  )}

                  {selectedCase.state === 'CUSTOMS_CLEARED' ? (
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
                        size={20}
                        color={LatitudeTokens.status.cleared.fg}
                      />
                      <Text
                        style={[
                          M3Typography.titleSmall,
                          { color: LatitudeTokens.status.cleared.fg },
                        ]}
                      >
                        Filed to CEISA 4.0 · Status: CLEARED + audit log saved
                      </Text>
                    </View>
                  ) : (
                    <M3Button
                      label="Submit to CEISA 4.0"
                      onPress={handleSubmitCeisa}
                      disabled={!submissionCheck.allowed}
                    />
                  )}
                </M3Card>
              )}

              {/* Immutable Audit Trail */}
              {(section === 'cases' || section === 'audit' || isDesktop) && (
                <M3Card>
                  <View style={styles.rowBetween}>
                    <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                      Audit trail (Immutable)
                    </Text>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant }]}>
                      {caseAuditEntries.length} events for {selectedCase.id}
                    </Text>
                  </View>

                  {auditLog.map((entry) => (
                    <View
                      key={entry.id}
                      style={[
                        styles.auditRow,
                        {
                          backgroundColor: colors.surfaceContainerLow,
                          borderColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      <View style={styles.flex1}>
                        <Text
                          style={[
                            M3Typography.labelMedium,
                            M3Typography.tabularNums,
                            { color: colors.onSurface },
                          ]}
                        >
                          {entry.shipmentId} · {entry.action}
                          {entry.pebNumber ? ` · ${entry.pebNumber}` : ''}
                        </Text>
                        <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                          {entry.summary}
                        </Text>
                      </View>
                      <Text
                        style={[
                          M3Typography.labelSmall,
                          M3Typography.tabularNums,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        {entry.timestamp}
                      </Text>
                    </View>
                  ))}
                </M3Card>
              )}
            </View>
          </View>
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
  },
  railItem: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    gap: 4,
    flexShrink: 0,
  },
  workspaceScroll: {
    padding: 16,
  },
  splitGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  stackGrid: {
    gap: 12,
  },
  queueCol: {
    width: 400,
    flexShrink: 0,
  },
  workbenchCol: {
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  fullWidth: {
    width: '100%',
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  compactCaseRow: {
    minHeight: LatitudeTokens.density.compactRowHeight + 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  caseRowMain: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  splitDocsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  hsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  hsInput: {
    minWidth: 150,
    flex: 1,
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderWidth: 1,
    borderRadius: M3Shape.cornerMedium,
    paddingHorizontal: 12,
    ...M3Typography.titleSmall,
  },
  auditRow: {
    minHeight: LatitudeTokens.density.compactRowHeight,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
});
