import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';
import { UserRole } from '../domain/types';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { M3Shape, M3Typography } from '../theme/tokens';
import { WorkspaceTrigger } from './WorkspaceSwitcherSheet';

export function SmartLclMark({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect width="32" height="32" rx="9" fill="#0D2B4E" />
      <Path d="M 7 18 L 16 11 L 25 18 L 22 21 L 16 16.5 L 10 21 Z" fill="#00D4FF" />
      <Path d="M 8 23 Q 16 20 24 23" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export interface AppTopBarProps {
  currentRole: UserRole;
  title: string;
  subtitle?: string;
  showBrandMark?: boolean;
  showThemeToggle?: boolean;
  minimalWorkspaceIcon?: boolean;
  leftSlot?: React.ReactNode;
  centerSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function AppTopBar({
  currentRole,
  title,
  subtitle,
  showBrandMark = true,
  showThemeToggle = false,
  minimalWorkspaceIcon = false,
  leftSlot,
  centerSlot,
  rightSlot,
}: AppTopBarProps) {
  const { mode, colors, fonts, toggleTheme } = useM3Theme();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surfaceContainerLowest,
          borderBottomColor: colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.left}>
        {leftSlot}
        {showBrandMark ? <SmartLclMark size={30} /> : null}
        <View style={styles.titles}>
          <Text
            numberOfLines={1}
            style={[
              M3Typography.titleMedium,
              { color: colors.onSurface, fontFamily: fonts.displayBold },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[
                M3Typography.labelSmall,
                { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {centerSlot ? <View style={styles.center}>{centerSlot}</View> : null}

      <View style={styles.right}>
        {rightSlot}
        {showThemeToggle ? (
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel="Toggle dark mode"
            style={[
              styles.iconBtn,
              webStyle({ cursor: 'pointer' }),
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Ionicons
              name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={colors.onSurface}
            />
          </Pressable>
        ) : null}
        <WorkspaceTrigger currentRole={currentRole} minimalIcon={minimalWorkspaceIcon} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 58,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  titles: {
    flex: 1,
    minWidth: 0,
  },
  center: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
