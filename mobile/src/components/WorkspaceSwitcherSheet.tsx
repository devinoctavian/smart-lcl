import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { UserRole } from '../domain/types';
import { useM3Theme } from '../theme/ThemeContext';
import { useExporterStore } from '../state/ExporterStore';
import { useWarehouseStore } from '../state/WarehouseStore';
import { useBrokerStore } from '../state/BrokerStore';
import { useImporterStore } from '../state/ImporterStore';
import { useAdminStore } from '../state/AdminStore';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography, StatusTokenKey } from '../theme/tokens';
import { BottomSheetModal } from './BottomSheetModal';

interface WorkspaceMeta {
  role: UserRole;
  initials: string;
  triggerLabel: string;
  title: string;
  subtitle: string;
  deviceTag: string;
  route: '/' | '/warehouse' | '/broker' | '/importer' | '/admin';
  avatarBg: string;
  avatarFg: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export const WORKSPACE_META: Record<UserRole, WorkspaceMeta> = {
  EXPORTER: {
    role: 'EXPORTER',
    initials: 'RS',
    triggerLabel: 'Batik Solo',
    title: 'SME Exporter',
    subtitle: 'Rina · Batik Solo Workshop',
    deviceTag: 'Mobile App',
    route: '/',
    avatarBg: '#0D2B4E',
    avatarFg: '#00D4FF',
    icon: 'phone-portrait-outline',
  },
  WAREHOUSE: {
    role: 'WAREHOUSE',
    initials: 'CF',
    triggerLabel: 'Batam CFS',
    title: 'Warehouse Operator',
    subtitle: 'CFS Batam · Dock A',
    deviceTag: 'Tablet Cockpit',
    route: '/warehouse',
    avatarBg: '#005C73',
    avatarFg: '#E5FBFF',
    icon: 'tablet-landscape-outline',
  },
  BROKER: {
    role: 'BROKER',
    initials: 'PS',
    triggerLabel: 'PPJK Sari',
    title: 'Customs Broker (PPJK)',
    subtitle: 'Sari · CEISA 4.0 & uCustoms',
    deviceTag: 'Desktop',
    route: '/broker',
    avatarBg: '#1A4270',
    avatarFg: '#D3E3FD',
    icon: 'desktop-outline',
  },
  IMPORTER: {
    role: 'IMPORTER',
    initials: 'KL',
    triggerLabel: 'KL Boutique',
    title: 'Malaysian Importer',
    subtitle: 'Buyer Link · tok-kl-0412',
    deviceTag: 'Mobile Web',
    route: '/importer',
    avatarBg: '#1A7A41',
    avatarFg: '#E8FBF0',
    icon: 'link-outline',
  },
  ADMIN: {
    role: 'ADMIN',
    initials: 'AD',
    triggerLabel: 'Ops Command',
    title: 'Platform Admin',
    subtitle: 'Executive Operations Center',
    deviceTag: 'Desktop',
    route: '/admin',
    avatarBg: '#3D2B08',
    avatarFg: '#FCD34D',
    icon: 'shield-checkmark-outline',
  },
};

const ORDERED_ROLES: UserRole[] = ['EXPORTER', 'WAREHOUSE', 'BROKER', 'IMPORTER', 'ADMIN'];

export function WorkspaceTrigger({
  currentRole,
  minimalIcon = false,
}: {
  currentRole: UserRole;
  minimalIcon?: boolean;
}) {
  const router = useRouter();
  const { mode, colors, statusPalette, fonts, setMode } = useM3Theme();
  const { missingDocs } = useExporterStore();
  const { lots } = useWarehouseStore();
  const { cases } = useBrokerStore();
  const { shipment: importerShipment } = useImporterStore();
  const { disputes, pendingConsolidatorsCount } = useAdminStore();
  const [open, setOpen] = useState(false);

  const mismatchCount = lots.filter((l) => l.state === 'SIZE_MISMATCH_ALERT').length;
  const flaggedCount = cases.filter((c) => c.hsFlagged || c.state === 'HS_FLAGGED').length;
  const openDisputesCount = disputes.filter((d) => d.status === 'OPEN').length;

  const meta = WORKSPACE_META[currentRole];

  const getBadge = (role: UserRole): { label: string; tone: StatusTokenKey } | null => {
    if (role === 'EXPORTER' && missingDocs.length > 0) {
      return { label: `${missingDocs.length} Doc Due`, tone: 'customsPending' };
    }
    if (role === 'WAREHOUSE' && mismatchCount > 0) {
      return { label: `${mismatchCount} Mismatch`, tone: 'mismatchAlert' };
    }
    if (role === 'BROKER' && flaggedCount > 0) {
      return { label: `${flaggedCount} HS Flag`, tone: 'hsFlagged' };
    }
    if (role === 'IMPORTER' && !importerShipment.dutiesPaid) {
      return { label: 'Duty Due', tone: 'dutyDue' };
    }
    if (role === 'ADMIN' && (openDisputesCount > 0 || pendingConsolidatorsCount > 0)) {
      return {
        label: openDisputesCount > 0 ? `${openDisputesCount} Disputes` : `${pendingConsolidatorsCount} Pending`,
        tone: openDisputesCount > 0 ? 'disputed' : 'customsPending',
      };
    }
    return null;
  };

  const handleSelect = (role: UserRole) => {
    setOpen(false);
    router.replace(WORKSPACE_META[role].route);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Switch workspace"
        style={({ pressed }) => [
          minimalIcon ? styles.minimalTrigger : styles.trigger,
          webStyle({ cursor: 'pointer' }),
          {
            backgroundColor: minimalIcon
              ? colors.surfaceContainerLow
              : colors.surfaceContainerLowest,
            borderColor: colors.outlineVariant,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        {minimalIcon ? (
          <Ionicons name="apps-outline" size={18} color={colors.onSurface} />
        ) : (
          <>
            <View style={[styles.avatar, { backgroundColor: meta.avatarBg }]}>
              <Text style={[styles.avatarText, { color: meta.avatarFg, fontFamily: fonts.sansBold }]}>
                {meta.initials}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[
                M3Typography.labelMedium,
                { color: colors.onSurface, fontFamily: fonts.sansSemiBold, maxWidth: 98 },
              ]}
            >
              {meta.triggerLabel}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.onSurfaceVariant} />
          </>
        )}
      </Pressable>

      <BottomSheetModal
        visible={open}
        onClose={() => setOpen(false)}
        title="Switch Workspace"
        subtitle="5 isolated role experiences · Cross-border LCL"
        maxWidth={480}
        footer={
          <View style={styles.themeFooter}>
            <View style={styles.themeLabelRow}>
              <Ionicons
                name={mode === 'dark' ? 'moon' : 'sunny'}
                size={16}
                color={colors.onSurfaceVariant}
              />
              <Text
                style={[
                  M3Typography.labelMedium,
                  { color: colors.onSurface, fontFamily: fonts.sansMedium },
                ]}
              >
                Appearance
              </Text>
            </View>
            <View
              style={[
                styles.segmented,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              {(['light', 'dark'] as const).map((t) => {
                const active = mode === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setMode(t)}
                    style={[
                      styles.segOption,
                      webStyle({ cursor: 'pointer' }),
                      active
                        ? {
                            backgroundColor: colors.surfaceContainerLowest,
                            borderColor: colors.outlineVariant,
                            borderWidth: 1,
                          }
                        : null,
                    ]}
                  >
                    <Ionicons
                      name={t === 'light' ? 'sunny-outline' : 'moon-outline'}
                      size={14}
                      color={active ? colors.onSurface : colors.onSurfaceVariant}
                    />
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        {
                          color: active ? colors.onSurface : colors.onSurfaceVariant,
                          fontFamily: fonts.sansSemiBold,
                        },
                      ]}
                    >
                      {t === 'light' ? 'Light' : 'Dark'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
      >
        <View style={styles.list}>
          {ORDERED_ROLES.map((role) => {
            const opt = WORKSPACE_META[role];
            const isCurrent = role === currentRole;
            const badge = getBadge(role);
            const badgePalette = badge ? statusPalette[badge.tone] : null;

            return (
              <Pressable
                key={role}
                onPress={() => handleSelect(role)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.roleRow,
                  webStyle({ cursor: 'pointer' }),
                  {
                    backgroundColor: isCurrent
                      ? colors.primaryContainer
                      : colors.surfaceContainerLow,
                    borderColor: isCurrent ? colors.primary : colors.outlineVariant,
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
              >
                <View style={[styles.roleAvatar, { backgroundColor: opt.avatarBg }]}>
                  <Text
                    style={[
                      styles.roleAvatarText,
                      { color: opt.avatarFg, fontFamily: fonts.sansBold },
                    ]}
                  >
                    {opt.initials}
                  </Text>
                </View>
                <View style={styles.roleText}>
                  <View style={styles.roleTitleLine}>
                    <Text
                      style={[
                        M3Typography.titleSmall,
                        {
                          color: isCurrent ? colors.onPrimaryContainer : colors.onSurface,
                          fontFamily: fonts.sansSemiBold,
                        },
                      ]}
                    >
                      {opt.title}
                    </Text>
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        {
                          color: isCurrent ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                          opacity: 0.78,
                          fontFamily: fonts.sansMedium,
                        },
                      ]}
                    >
                      {opt.deviceTag}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      M3Typography.bodySmall,
                      {
                        color: isCurrent ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                        fontFamily: fonts.sansRegular,
                      },
                    ]}
                  >
                    {opt.subtitle}
                  </Text>
                </View>
                {badge && badgePalette ? (
                  <View
                    style={[
                      styles.liveBadge,
                      {
                        backgroundColor: badgePalette.bg,
                        borderColor: badgePalette.border,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 99,
                        backgroundColor: LatitudeTokens.statusDot[badge.tone],
                      }}
                    />
                    <Text
                      style={[
                        M3Typography.labelSmall,
                        { color: badgePalette.fg, fontFamily: fonts.sansSemiBold },
                      ]}
                    >
                      {badge.label}
                    </Text>
                  </View>
                ) : isCurrent ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.onPrimaryContainer}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    height: 40,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    paddingLeft: 5,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  minimalTrigger: {
    width: 38,
    height: 38,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 10,
  },
  list: {
    gap: 8,
  },
  roleRow: {
    minHeight: 60,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleAvatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleAvatarText: {
    fontSize: 12,
  },
  roleText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  roleTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  themeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  themeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: M3Shape.cornerFull,
  },
});
