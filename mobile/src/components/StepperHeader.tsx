import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { M3Shape, M3Typography } from '../theme/tokens';

export function StepperHeader({
  steps,
  currentStep,
  onSelectStep,
}: {
  steps: string[];
  currentStep: number;
  onSelectStep?: (idx: number) => void;
}) {
  const { colors, fonts } = useM3Theme();

  return (
    <View style={styles.row}>
      {steps.map((label, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        const clickable = Boolean(onSelectStep && idx <= currentStep);

        return (
          <React.Fragment key={label}>
            <Pressable
              disabled={!clickable}
              onPress={() => clickable && onSelectStep?.(idx)}
              style={[styles.stepItem, clickable ? webStyle({ cursor: 'pointer' }) : null]}
            >
              <View
                style={[
                  styles.circle,
                  {
                    backgroundColor: done
                      ? colors.secondary
                      : active
                      ? colors.primary
                      : colors.surfaceContainerHighest,
                    borderColor: active
                      ? colors.primary
                      : done
                      ? colors.secondary
                      : colors.outlineVariant,
                  },
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={14} color={colors.onSecondary} />
                ) : (
                  <Text
                    style={[
                      M3Typography.labelSmall,
                      M3Typography.tabularNums,
                      {
                        color: active ? colors.onPrimary : colors.onSurfaceVariant,
                        fontFamily: fonts.sansBold,
                      },
                    ]}
                  >
                    {idx + 1}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  M3Typography.labelSmall,
                  {
                    color: active || done ? colors.onSurface : colors.onSurfaceVariant,
                    fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
            {idx < steps.length - 1 ? (
              <View
                style={[
                  styles.connector,
                  {
                    backgroundColor: idx < currentStep ? colors.secondary : colors.outlineVariant,
                  },
                ]}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  stepItem: {
    alignItems: 'center',
    gap: 4,
    minWidth: 52,
  },
  circle: {
    width: 26,
    height: 26,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    flex: 1,
    height: 2,
    borderRadius: 2,
    marginBottom: 18,
  },
});
