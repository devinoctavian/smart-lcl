import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { UserRole } from '../domain/types';
import { useM3Theme } from '../theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';
import { M3Button } from './M3Button';

interface RoleOption {
  role: UserRole;
  title: string;
  subtitle: string;
  route?: '/' | '/warehouse' | '/broker' | '/importer' | '/admin';
  icon: keyof typeof Ionicons.glyphMap;
  ready: boolean;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: 'EXPORTER',
    title: 'SME Exporter (Mobile)',
    subtitle: 'Rina · Quote, Docs, AYU & Live Tracking',
    route: '/',
    icon: 'phone-portrait-outline',
    ready: true,
  },
  {
    role: 'WAREHOUSE',
    title: 'Warehouse CFS (Tablet)',
    subtitle: 'CFS Batam · Scan, Mismatch & 20GP Load Plan',
    route: '/warehouse',
    icon: 'tablet-landscape-outline',
    ready: true,
  },
  {
    role: 'BROKER',
    title: 'Customs Broker PPJK (Desktop)',
    subtitle: 'PPJK Sari · HS Code Triage & CEISA 4.0',
    route: '/broker',
    icon: 'desktop-outline',
    ready: true,
  },
  {
    role: 'IMPORTER',
    title: 'Malaysian Importer (Mobile Web)',
    subtitle: 'KL Boutique · No-Install Link, Landed Cost & Receipt',
    route: '/importer',
    icon: 'link-outline',
    ready: true,
  },
  {
    role: 'ADMIN',
    title: 'Platform Admin (Desktop)',
    subtitle: 'Operations · KPIs, Approvals, Pricing & Disputes',
    route: '/admin',
    icon: 'shield-checkmark-outline',
    ready: true,
  },
];

export function RoleSwitcherButton({
  currentRole,
}: {
  currentRole: UserRole;
}) {
  const router = useRouter();
  const { colors } = useM3Theme();
  const [open, setOpen] = React.useState(false);

  const handleSelect = (opt: RoleOption) => {
    if (!opt.ready || !opt.route) return;
    setOpen(false);
    router.replace(opt.route);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Switch role workspace"
        style={[
          styles.triggerBtn,
          {
            backgroundColor: colors.secondaryContainer,
            borderColor: colors.secondary,
          },
        ]}
      >
        <Ionicons name="people-outline" size={16} color={colors.onSecondaryContainer} />
        <Text style={[M3Typography.labelMedium, { color: colors.onSecondaryContainer }]}>
          Roles
        </Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.overlay}>
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
              Switch Smart LCL Workspace
            </Text>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              Each workspace enforces strict 5-role RBAC isolation.
            </Text>

            <View style={styles.list}>
              {ROLE_OPTIONS.map((opt) => {
                const isCurrent = opt.role === currentRole;
                return (
                  <Pressable
                    key={opt.role}
                    onPress={() => handleSelect(opt)}
                    disabled={!opt.ready}
                    accessibilityRole="button"
                    style={[
                      styles.itemRow,
                      {
                        backgroundColor: isCurrent
                          ? colors.primaryContainer
                          : colors.surfaceContainerLow,
                        borderColor: isCurrent ? colors.primary : colors.outlineVariant,
                        opacity: opt.ready ? 1 : 0.6,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={20}
                      color={isCurrent ? colors.onPrimaryContainer : colors.onSurface}
                    />
                    <View style={styles.itemText}>
                      <Text
                        style={[
                          M3Typography.titleSmall,
                          {
                            color: isCurrent
                              ? colors.onPrimaryContainer
                              : colors.onSurface,
                          },
                        ]}
                      >
                        {opt.title}
                      </Text>
                      <Text
                        style={[
                          M3Typography.bodySmall,
                          {
                            color: isCurrent
                              ? colors.onPrimaryContainer
                              : colors.onSurfaceVariant,
                          },
                        ]}
                      >
                        {opt.subtitle}
                      </Text>
                    </View>
                    {!opt.ready && (
                      <View
                        style={[
                          styles.badge,
                          { backgroundColor: colors.surfaceContainerHighest },
                        ]}
                      >
                        <Text
                          style={[
                            M3Typography.labelSmall,
                            { color: colors.onSurfaceVariant },
                          ]}
                        >
                          Next Epic
                        </Text>
                      </View>
                    )}
                    {isCurrent && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.onPrimaryContainer}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <M3Button
              label="Close"
              variant="outlined"
              onPress={() => setOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  triggerBtn: {
    minHeight: LatitudeTokens.density.minTouchTarget - 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 43, 78, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    borderRadius: M3Shape.cornerExtraLarge,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  list: {
    gap: 8,
    marginVertical: 4,
  },
  itemRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: M3Shape.cornerFull,
  },
});
