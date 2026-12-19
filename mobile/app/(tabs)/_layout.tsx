import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { getElevationStyle } from '../../src/theme/elevation';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

function TabIcon({
  focused,
  activeName,
  inactiveName,
  color,
  badgeCount,
}: {
  focused: boolean;
  activeName: keyof typeof Ionicons.glyphMap;
  inactiveName: keyof typeof Ionicons.glyphMap;
  color: string | undefined;
  badgeCount?: number;
}) {
  const { colors } = useM3Theme();
  return (
    <View
      style={[
        styles.iconPill,
        focused ? { backgroundColor: colors.primaryContainer } : null,
      ]}
    >
      <Ionicons
        name={focused ? activeName : inactiveName}
        size={20}
        color={focused ? colors.onPrimaryContainer : color}
      />
      {badgeCount && badgeCount > 0 ? (
        <View style={[styles.dotBadge, { backgroundColor: LatitudeTokens.statusDot.mismatchAlert }]} />
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  const { mode, colors, glass, fonts } = useM3Theme();
  const { missingDocs } = useExporterStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.onSurface,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarStyle: [
          styles.floatingTabBar,
          getElevationStyle('level2', mode),
          webStyle({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }),
          {
            backgroundColor: glass.bg,
            borderColor: glass.border,
          },
        ],
        tabBarItemStyle: {
          minHeight: 54,
          paddingTop: 4,
          paddingBottom: 2,
        },
        tabBarLabelStyle: {
          ...M3Typography.labelSmall,
          fontSize: 10.5,
          fontFamily: fonts.sansSemiBold,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              activeName="home"
              inactiveName="home-outline"
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="shipments"
        options={{
          title: 'Shipments',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              activeName="cube"
              inactiveName="cube-outline"
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              activeName="add-circle"
              inactiveName="add-circle-outline"
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="ayu"
        options={{
          title: 'AYU',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              activeName="sparkles"
              inactiveName="sparkles-outline"
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="documents"
        options={{
          title: 'Docs',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              activeName="document-text"
              inactiveName="document-text-outline"
              color={typeof color === 'string' ? color : undefined}
              badgeCount={missingDocs.length}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  floatingTabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    height: 66,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingBottom: 4,
    paddingTop: 2,
    maxWidth: 536,
    alignSelf: 'center',
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dotBadge: {
    position: 'absolute',
    top: 4,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});
