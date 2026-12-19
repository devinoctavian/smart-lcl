import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  flex?: number;
  minWidth?: number;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectedKey?: string;
  onSelectRow?: (row: T) => void;
  pinAccent?: (row: T) => string | undefined;
  density?: 'compact' | 'comfortable';
  emptyLabel?: string;
  minTableWidth?: number;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectedKey,
  onSelectRow,
  pinAccent,
  density = 'compact',
  emptyLabel = 'No records match your current filter.',
  minTableWidth = 640,
}: DataTableProps<T>) {
  const { mode, colors, fonts } = useM3Theme();
  const rowHeight =
    density === 'compact'
      ? LatitudeTokens.density.compactRowHeight
      : LatitudeTokens.density.comfortableRowHeight;

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surfaceContainerLowest,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ minWidth: minTableWidth, flex: 1 }}>
          {/* Header */}
          <View
            style={[
              styles.headerRow,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderBottomColor: colors.outlineVariant,
              },
            ]}
          >
            {columns.map((col) => (
              <View
                key={col.key}
                style={[
                  styles.cell,
                  {
                    flex: col.flex ?? 1,
                    minWidth: col.minWidth ?? 80,
                    alignItems:
                      col.align === 'right'
                        ? 'flex-end'
                        : col.align === 'center'
                        ? 'center'
                        : 'flex-start',
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    M3Typography.labelSmall,
                    {
                      color: colors.onSurfaceVariant,
                      fontFamily: fonts.sansSemiBold,
                      textTransform: 'uppercase',
                      letterSpacing: 0.55,
                    },
                  ]}
                >
                  {col.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Rows */}
          {rows.length === 0 ? (
            <View style={styles.empty}>
              <Text
                style={[
                  M3Typography.bodySmall,
                  { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular },
                ]}
              >
                {emptyLabel}
              </Text>
            </View>
          ) : (
            rows.map((row, idx) => {
              const key = rowKey(row);
              const selected = key === selectedKey;
              const accent = pinAccent?.(row);
              const bg = selected
                ? mode === 'dark'
                  ? 'rgba(0, 212, 255, 0.12)'
                  : colors.primaryContainer
                : accent
                ? mode === 'dark'
                  ? 'rgba(255, 90, 95, 0.08)'
                  : 'rgba(255, 234, 234, 0.42)'
                : idx % 2 === 1
                ? mode === 'dark'
                  ? 'rgba(255,255,255,0.015)'
                  : 'rgba(244,247,251,0.55)'
                : 'transparent';

              return (
                <Pressable
                  key={key}
                  disabled={!onSelectRow}
                  onPress={() => onSelectRow?.(row)}
                  style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [
                    styles.dataRow,
                    onSelectRow ? webStyle({ cursor: 'pointer' }) : null,
                    {
                      minHeight: rowHeight,
                      backgroundColor:
                        hovered && !selected
                          ? mode === 'dark'
                            ? 'rgba(255,255,255,0.04)'
                            : colors.surfaceContainerLow
                          : bg,
                      borderBottomColor: colors.outlineVariant,
                      borderBottomWidth: idx < rows.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  {accent ? (
                    <View style={[styles.accentBar, { backgroundColor: accent }]} />
                  ) : null}
                  {columns.map((col) => (
                    <View
                      key={col.key}
                      style={[
                        styles.cell,
                        {
                          flex: col.flex ?? 1,
                          minWidth: col.minWidth ?? 80,
                          alignItems:
                            col.align === 'right'
                              ? 'flex-end'
                              : col.align === 'center'
                              ? 'center'
                              : 'flex-start',
                        },
                      ]}
                    >
                      {col.render(row)}
                    </View>
                  ))}
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: M3Shape.cornerCard,
    borderWidth: 1,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    borderBottomWidth: 1,
    paddingHorizontal: 10,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    position: 'relative',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  cell: {
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  empty: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
