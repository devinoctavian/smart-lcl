import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography, StatusTokenKey } from '../theme/tokens';

export interface RailItem<K extends string = string> {
  key: K;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon?: keyof typeof Ionicons.glyphMap;
  badgeCount?: number;
  badgeTone?: StatusTokenKey;
}

export function NavigationRail<K extends string>({
  items,
  activeKey,
  onSelect,
  expanded,
  onToggleExpand,
  footer,
}: {
  items: RailItem<K>[];
  activeKey: K;
  onSelect: (key: K) => void;
  expanded: boolean;
  onToggleExpand: () => void;
  footer?: React.ReactNode;
}) {
  const { mode, colors, statusPalette, fonts } = useM3Theme();

  return (
    <View
      style={[
        styles.rail,
        webStyle({ transitionDuration: '180ms', transitionProperty: 'width' }),
        {
          width: expanded ? 228 : 74,
          backgroundColor: colors.surfaceContainerLowest,
          borderRightColor: colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.top}>
        {items.map((item) => {
          const active = item.key === activeKey;
          const badgeTone = item.badgeTone ?? 'mismatchAlert';
          const badgePal = statusPalette[badgeTone];

          return (
            <Pressable
              key={item.key}
              onPress={() => onSelect(item.key)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [
                expanded ? styles.itemExpanded : styles.itemCollapsed,
                webStyle({ cursor: 'pointer' }),
                {
                  backgroundColor: active
                    ? colors.primaryContainer
                    : hovered
                    ? colors.surfaceContainerLow
                    : 'transparent',
                },
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={active && item.activeIcon ? item.activeIcon : item.icon}
                  size={20}
                  color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                />
                {!expanded && item.badgeCount && item.badgeCount > 0 ? (
                  <View
                    style={[
                      styles.dotBadge,
                      { backgroundColor: LatitudeTokens.statusDot[badgeTone] },
                    ]}
                  />
                ) : null}
              </View>
              {expanded ? (
                <>
                  <Text
                    numberOfLines={1}
                    style={[
                      M3Typography.labelLarge,
                      {
                        flex: 1,
                        color: active ? colors.onPrimaryContainer : colors.onSurface,
                        fontFamily: active ? fonts.sansSemiBold : fonts.sansMedium,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <View
                      style={[
                        styles.countBadge,
                        {
                          backgroundColor: badgePal.bg,
                          borderColor: badgePal.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          { fontSize: 10, color: badgePal.fg, fontFamily: fonts.sansBold },
                          M3Typography.tabularNums,
                        ]}
                      >
                        {item.badgeCount}
                      </Text>
                    </View>
                  ) : null}
                </>
              ) : (
                <Text
                  numberOfLines={1}
                  style={[
                    {
                      fontSize: 10,
                      color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                      fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                    },
                  ]}
                >
                  {item.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.bottom, { borderTopColor: colors.outlineVariant }]}>
        {footer}
        <Pressable
          onPress={onToggleExpand}
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          style={[
            styles.toggleBtn,
            webStyle({ cursor: 'pointer' }),
            {
              backgroundColor: mode === 'dark' ? colors.surfaceContainerLow : colors.surfaceContainer,
            },
          ]}
        >
          <Ionicons
            name={expanded ? 'chevron-back' : 'chevron-forward'}
            size={16}
            color={colors.onSurfaceVariant}
          />
          {expanded ? (
            <Text
              style={[
                M3Typography.labelSmall,
                { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium },
              ]}
            >
              Collapse
            </Text>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    borderRightWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  top: {
    gap: 6,
  },
  itemExpanded: {
    minHeight: 44,
    borderRadius: M3Shape.cornerMedium,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemCollapsed: {
    minHeight: 52,
    borderRadius: M3Shape.cornerMedium,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
  },
  dotBadge: {
    position: 'absolute',
    top: -2,
    right: -3,
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  bottom: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 8,
  },
  toggleBtn: {
    height: 36,
    borderRadius: M3Shape.cornerSmall,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
