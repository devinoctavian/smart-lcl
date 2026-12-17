import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

function HeaderActions() {
  const router = useRouter();
  const { mode, colors, toggleTheme } = useM3Theme();
  return (
    <View style={styles.headerActionsRow}>
      <Pressable
        onPress={() => router.push('/warehouse')}
        accessibilityRole="button"
        accessibilityLabel="Open CFS Tablet"
        style={[
          styles.roleSwitchBtn,
          {
            backgroundColor: colors.secondaryContainer,
            borderColor: colors.secondary,
          },
        ]}
      >
        <Ionicons name="tablet-landscape-outline" size={16} color={colors.onSecondaryContainer} />
        <Text style={[styles.headerActionText, { color: colors.onSecondaryContainer }]}>
          CFS Tablet
        </Text>
      </Pressable>
      <Pressable
        onPress={toggleTheme}
        accessibilityRole="button"
        accessibilityLabel="Toggle color theme"
        style={styles.headerAction}
      >
        <Ionicons
          name={mode === 'light' ? 'moon-outline' : 'sunny-outline'}
          size={20}
          color={colors.onSurface}
        />
        <Text style={[styles.headerActionText, { color: colors.onSurfaceVariant }]}>
          {mode === 'light' ? 'Dark' : 'Light'}
        </Text>
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useM3Theme();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { ...M3Typography.titleMedium, color: colors.onSurface },
        headerShadowVisible: false,
        headerRight: () => <HeaderActions />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.outlineVariant,
          height: 64,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarItemStyle: {
          minHeight: LatitudeTokens.density.minTouchTarget,
        },
        tabBarLabelStyle: {
          ...M3Typography.labelSmall,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'Smart LCL · Exporter',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="shipments"
        options={{
          title: 'Shipments',
          headerTitle: 'My Shipments',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
          headerTitle: 'Quote & Book LCL',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="ayu"
        options={{
          title: 'AYU',
          headerTitle: 'AYU Assistant',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sparkles-outline" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="documents"
        options={{
          title: 'Docs',
          headerTitle: 'Documents & Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 4,
  },
  roleSwitchBtn: {
    minHeight: LatitudeTokens.density.minTouchTarget - 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  headerAction: {
    minWidth: LatitudeTokens.density.minTouchTarget,
    minHeight: LatitudeTokens.density.minTouchTarget,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: M3Shape.cornerFull,
  },
  headerActionText: {
    ...M3Typography.labelMedium,
  },
});
