import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { webStyle } from '../theme/webStyles';
import { M3Shape, M3Typography } from '../theme/tokens';

export interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
  children: React.ReactNode;
  scrollable?: boolean;
}

export function BottomSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  headerRight,
  footer,
  maxWidth = 560,
  children,
  scrollable = true,
}: BottomSheetModalProps) {
  const { width, height } = useWindowDimensions();
  const { mode, colors, fonts } = useM3Theme();
  const isCentered = width >= 768;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isCentered ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.overlay,
          isCentered ? styles.overlayCenter : styles.overlayBottom,
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            getElevationStyle('level3', mode),
            isCentered
              ? { maxWidth, borderRadius: M3Shape.cornerSheet, maxHeight: height * 0.9 }
              : {
                  borderTopLeftRadius: M3Shape.cornerSheet,
                  borderTopRightRadius: M3Shape.cornerSheet,
                  borderBottomLeftRadius: 0,
                  borderBottomRightRadius: 0,
                  maxHeight: height * 0.92,
                },
            {
              backgroundColor: colors.surface,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          {!isCentered ? (
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: colors.outlineVariant }]} />
            </View>
          ) : null}

          <View style={[styles.header, { borderBottomColor: colors.outlineVariant }]}>
            <View style={styles.headerText}>
              <Text
                style={[
                  M3Typography.titleMedium,
                  { color: colors.onSurface, fontFamily: fonts.displaySemiBold },
                ]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    M3Typography.bodySmall,
                    { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular },
                  ]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
            {headerRight}
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={[
                styles.closeBtn,
                webStyle({ cursor: 'pointer' }),
                { backgroundColor: colors.surfaceContainerLow },
              ]}
            >
              <Ionicons name="close" size={18} color={colors.onSurface} />
            </Pressable>
          </View>

          {scrollable ? (
            <ScrollView
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.bodyContent, { flexShrink: 1 }]}>{children}</View>
          )}

          {footer ? (
            <View
              style={[
                styles.footer,
                {
                  borderTopColor: colors.outlineVariant,
                  backgroundColor: colors.surfaceContainerLowest,
                },
              ]}
            >
              {footer}
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 17, 30, 0.56)',
  },
  overlayBottom: {
    justifyContent: 'flex-end',
  },
  overlayCenter: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    borderWidth: 1,
    overflow: 'hidden',
  },
  handleWrap: {
    paddingTop: 10,
    paddingBottom: 2,
    alignItems: 'center',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: M3Shape.cornerFull,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyContent: {
    padding: 18,
    gap: 14,
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
});
