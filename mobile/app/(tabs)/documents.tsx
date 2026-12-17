import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { ScreenShell } from '../../src/components/ScreenShell';
import { DocStatus } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

type DocFilter = 'All' | DocStatus;

export default function DocumentsAndProfileScreen() {
  const { mode, colors, toggleTheme } = useM3Theme();
  const { profile, allDocuments, uploadDocument } = useExporterStore();
  const [filter, setFilter] = useState<DocFilter>('All');

  const filteredDocs = useMemo(
    () =>
      filter === 'All'
        ? allDocuments
        : allDocuments.filter((d) => d.status === filter),
    [allDocuments, filter]
  );

  return (
    <ScreenShell>
      {/* Profile & RBAC Scope Card */}
      <M3Card variant="tonal">
        <View style={styles.rowBetween}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={[M3Typography.titleMedium, { color: colors.onPrimary }]}>
                {profile.initials}
              </Text>
            </View>
            <View style={styles.flex1}>
              <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
                {profile.name}
              </Text>
              <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                {profile.businessName} · {profile.location}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.rbacPill,
              { backgroundColor: colors.secondaryContainer },
            ]}
          >
            <Text style={[M3Typography.labelSmall, { color: colors.onSecondaryContainer }]}>
              Exporter RBAC
            </Text>
          </View>
        </View>

        <View style={[styles.spaciousRow, { borderTopColor: colors.outlineVariant }]}>
          <Text style={[M3Typography.bodyMedium, { color: colors.onSurface }]}>
            Material 3 Dark Theme
          </Text>
          <Switch
            value={mode === 'dark'}
            onValueChange={toggleTheme}
            accessibilityLabel="Material 3 Dark Theme"
          />
        </View>
      </M3Card>

      {/* Document Filter Tabs */}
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
                {
                  backgroundColor: active ? colors.primary : colors.surfaceContainerLowest,
                  borderColor: active ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelMedium,
                  { color: active ? colors.onPrimary : colors.onSurfaceVariant },
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Document List */}
      {filteredDocs.map((doc) => {
        const palette =
          doc.status === 'Verified'
            ? LatitudeTokens.status.cleared
            : doc.status === 'Required'
            ? LatitudeTokens.status.mismatchAlert
            : LatitudeTokens.status.customsPending;

        return (
          <M3Card key={doc.id}>
            <View style={styles.docItemRow}>
              <Ionicons
                name={
                  doc.status === 'Verified'
                    ? 'checkmark-circle'
                    : doc.status === 'Required'
                    ? 'alert-circle'
                    : 'time'
                }
                size={22}
                color={palette.fg}
              />
              <View style={styles.flex1}>
                <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                  {doc.name}
                </Text>
                <Text
                  style={[
                    M3Typography.bodySmall,
                    M3Typography.tabularNums,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {doc.shipmentId} · {doc.autoFilled ? 'Auto-filled by AYU' : doc.dueDate ?? 'Exporter upload'}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: palette.bg, borderColor: palette.border },
                ]}
              >
                <Text style={[M3Typography.labelSmall, { color: palette.fg }]}>
                  {doc.status}
                </Text>
              </View>
            </View>

            {doc.status === 'Required' && (
              <M3Button
                label="Upload Certificate (Simulate)"
                variant="tonal"
                onPress={() => uploadDocument(doc.id)}
              />
            )}
          </M3Card>
        );
      })}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rbacPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
    flexShrink: 0,
  },
  spaciousRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight,
    borderTopWidth: 1,
    marginTop: 6,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    flex: 1,
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docItemRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight - 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
});
