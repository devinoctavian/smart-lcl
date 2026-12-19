import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useM3Theme } from '../../theme/ThemeContext';
import { M3Shape, M3Typography } from '../../theme/tokens';

export function Sparkline({
  data,
  color = '#00B4DF',
  width = 88,
  height = 28,
}: {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = Math.max(1, max - min);
  const pad = 3;
  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return { x, y };
  });

  const lineD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;
  const last = points[points.length - 1];

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.28" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={areaD} fill={`url(#spark-${color.replace('#', '')})`} />
      <Path d={lineD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last.x} cy={last.y} r="2.8" fill={color} />
    </Svg>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
}

export function MiniBarChart({
  data,
  height = 132,
  barColor,
  highlightIndex,
}: {
  data: BarDatum[];
  height?: number;
  barColor?: string;
  highlightIndex?: number;
}) {
  const { colors, fonts } = useM3Theme();
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const defaultColor = barColor ?? colors.secondary;

  return (
    <View style={[styles.barChart, { height }]}>
      {data.map((item, idx) => {
        const pct = Math.max(8, Math.round((item.value / maxVal) * 100));
        const fill = item.color ?? (idx === highlightIndex ? colors.primary : defaultColor);
        return (
          <View key={item.label} style={styles.barCol}>
            {item.displayValue ? (
              <Text
                numberOfLines={1}
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: colors.onSurface, fontFamily: fonts.monoMedium, fontSize: 10 },
                ]}
              >
                {item.displayValue}
              </Text>
            ) : null}
            <View
              style={[
                styles.barTrack,
                { backgroundColor: colors.surfaceContainer },
              ]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    height: `${pct}%`,
                    backgroundColor: fill,
                  },
                ]}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                M3Typography.labelSmall,
                { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium, fontSize: 10 },
              ]}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function DonutGauge({
  pct,
  size = 86,
  strokeWidth = 9,
  color,
  centerLabel,
  centerSublabel,
}: {
  pct: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  centerLabel: string;
  centerSublabel?: string;
}) {
  const { colors, fonts } = useM3Theme();
  const clamped = Math.max(0, Math.min(100, pct));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const activeColor = color ?? colors.secondary;

  return (
    <View style={[styles.donutWrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceContainerHighest}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.donutCenter}>
        <Text
          style={[
            M3Typography.titleSmall,
            M3Typography.tabularNums,
            { color: colors.onSurface, fontFamily: fonts.displayBold },
          ]}
        >
          {centerLabel}
        </Text>
        {centerSublabel ? (
          <Text
            style={[
              { fontSize: 10, color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium },
            ]}
          >
            {centerSublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function HorizontalBarRow({
  label,
  valueText,
  pct,
  color,
  targetPct,
}: {
  label: string;
  valueText: string;
  pct: number;
  color: string;
  targetPct?: number;
}) {
  const { colors, fonts } = useM3Theme();
  const clamped = Math.max(0, Math.min(100, pct));

  return (
    <View style={{ gap: 5 }}>
      <View style={styles.hBarHead}>
        <Text
          numberOfLines={1}
          style={[
            M3Typography.labelMedium,
            { color: colors.onSurface, fontFamily: fonts.sansMedium, flex: 1 },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            M3Typography.labelMedium,
            M3Typography.tabularNums,
            { color: colors.onSurface, fontFamily: fonts.monoSemiBold },
          ]}
        >
          {valueText}
        </Text>
      </View>
      <View style={[styles.hBarTrack, { backgroundColor: colors.surfaceContainerHighest }]}>
        <Svg width="100%" height={8} viewBox="0 0 100 8" preserveAspectRatio="none">
          <Rect x="0" y="0" width={clamped} height="8" rx="4" fill={color} />
          {targetPct !== undefined ? (
            <Rect x={targetPct} y="0" width="1.5" height="8" fill={colors.onSurface} opacity="0.4" />
          ) : null}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    gap: 6,
  },
  barTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 36,
    borderRadius: M3Shape.cornerSmall,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: M3Shape.cornerSmall,
  },
  donutWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hBarHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  hBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
});
