import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { useNativeDriverSafe } from '../theme/webStyles';
import { M3Shape, M3Typography } from '../theme/tokens';

export interface MaritimeRouteMapProps {
  origin: string;
  destination: string;
  progressPct: number;
  vesselName?: string;
  etaLabel?: string;
  compact?: boolean;
}

export function MaritimeRouteMap({
  origin,
  destination,
  progressPct,
  vesselName,
  etaLabel,
  compact = false,
}: MaritimeRouteMapProps) {
  const { mode, colors, fonts } = useM3Theme();
  const clamped = Math.max(0.05, Math.min(0.95, progressPct / 100));
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: useNativeDriverSafe }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, useNativeDriver: useNativeDriverSafe }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const p0 = { x: 74, y: 98 };
  const pc = { x: 180, y: 46 };
  const p1 = { x: 274, y: 72 };

  const t = clamped;
  const inv = 1 - t;
  const vx = inv * inv * p0.x + 2 * inv * t * pc.x + t * t * p1.x;
  const vy = inv * inv * p0.y + 2 * inv * t * pc.y + t * t * p1.y;

  const fullPath = `M ${p0.x} ${p0.y} Q ${pc.x} ${pc.y} ${p1.x} ${p1.y}`;
  // Subdivide quadratic Bezier up to t for solid traveled stroke
  const q1x = inv * p0.x + t * pc.x;
  const q1y = inv * p0.y + t * pc.y;
  const traveledPath = `M ${p0.x} ${p0.y} Q ${q1x.toFixed(1)} ${q1y.toFixed(1)} ${vx.toFixed(1)} ${vy.toFixed(1)}`;

  const seaTop = mode === 'dark' ? '#071B2B' : '#E7F4FA';
  const seaBottom = mode === 'dark' ? '#0A2538' : '#D2ECF7';
  const landFill = mode === 'dark' ? '#16283D' : '#C9D9E8';
  const landStroke = mode === 'dark' ? '#243C58' : '#AEC4D9';
  const gridColor = mode === 'dark' ? 'rgba(0,212,255,0.08)' : 'rgba(13,43,78,0.06)';
  const labelColor = mode === 'dark' ? '#9FB0C7' : '#35506E';
  const height = compact ? 108 : 148;

  return (
    <View
      style={[
        styles.wrap,
        {
          height,
          borderColor: colors.outlineVariant,
          backgroundColor: seaTop,
        },
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid meet">
        <Defs>
          <LinearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={seaTop} />
            <Stop offset="1" stopColor={seaBottom} />
          </LinearGradient>
        </Defs>
        <Rect width="360" height="140" fill="url(#seaGrad)" />

        {/* Subtle nautical latitude/longitude grid */}
        {[35, 70, 105].map((y) => (
          <Path key={`h-${y}`} d={`M 0 ${y} L 360 ${y}`} stroke={gridColor} strokeWidth="1" />
        ))}
        {[90, 180, 270].map((x) => (
          <Path key={`v-${x}`} d={`M ${x} 0 L ${x} 140`} stroke={gridColor} strokeWidth="1" />
        ))}

        {/* Stylized Strait landmasses (Sumatra/Batam bottom-left, Malay Peninsula top-right) */}
        <Path
          d="M 0 112 Q 55 88 118 118 Q 160 132 204 140 L 0 140 Z"
          fill={landFill}
          stroke={landStroke}
          strokeWidth="1"
        />
        <Path
          d="M 192 0 L 360 0 L 360 88 Q 312 68 272 52 Q 225 32 192 0 Z"
          fill={landFill}
          stroke={landStroke}
          strokeWidth="1"
        />
        <Path
          d="M 118 54 Q 140 44 162 54 Q 150 68 122 65 Z"
          fill={landFill}
          stroke={landStroke}
          strokeWidth="1"
          opacity="0.7"
        />

        {/* Route lanes */}
        <Path
          d={fullPath}
          stroke={mode === 'dark' ? '#3B5978' : '#7A97B5'}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
        <Path
          d={traveledPath}
          stroke="#00B4DF"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Origin & destination port markers */}
        <Circle cx={p0.x} cy={p0.y} r="7" fill="#0D2B4E" stroke="#FFFFFF" strokeWidth="2" />
        <Circle cx={p1.x} cy={p1.y} r="7" fill="#1A7A41" stroke="#FFFFFF" strokeWidth="2" />

        {/* Vessel marker */}
        <Circle cx={vx} cy={vy} r="12" fill="#00D4FF" opacity="0.22" />
        <Circle cx={vx} cy={vy} r="6.5" fill="#00D4FF" stroke="#0D2B4E" strokeWidth="2" />

        {/* Port Labels */}
        <SvgText
          x={p0.x}
          y={p0.y + 22}
          fontSize="9.5"
          fontWeight="700"
          fill={labelColor}
          textAnchor="middle"
        >
          {origin.toUpperCase()}
        </SvgText>
        <SvgText
          x={p1.x}
          y={p1.y + 22}
          fontSize="9.5"
          fontWeight="700"
          fill={labelColor}
          textAnchor="middle"
        >
          {destination.toUpperCase()}
        </SvgText>
        <SvgText
          x={180}
          y={131}
          fontSize="8"
          fontWeight="600"
          fill={labelColor}
          opacity="0.58"
          textAnchor="middle"
        >
          MALACCA / JOHOR STRAIT
        </SvgText>
      </Svg>

      {/* Top overlay pill */}
      <View style={styles.overlayTop}>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: mode === 'dark' ? 'rgba(7,17,30,0.82)' : 'rgba(255,255,255,0.92)',
              borderColor: colors.outlineVariant,
              flexShrink: 0,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.liveDot,
              {
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
              },
            ]}
          />
          <Text
            numberOfLines={1}
            style={[
              M3Typography.labelSmall,
              M3Typography.tabularNums,
              { color: colors.onSurface, fontFamily: fonts.sansSemiBold },
            ]}
          >
            {vesselName ? `${vesselName} · ` : ''}{Math.round(clamped * 100)}% Route
          </Text>
        </View>
        {etaLabel ? (
          <View
            style={[
              styles.etaBadge,
              { backgroundColor: '#0D2B4E', flexShrink: 1, maxWidth: '56%' },
            ]}
          >
            <Ionicons name="time-outline" size={12} color="#00D4FF" />
            <Text
              numberOfLines={1}
              style={[
                M3Typography.labelSmall,
                M3Typography.tabularNums,
                { color: '#FFFFFF', fontFamily: fonts.sansSemiBold },
              ]}
            >
              {etaLabel.replace(/^ETA\s+/i, 'ETA ').split('—')[0].trim()}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: M3Shape.cornerCard,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  overlayTop: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: '#00B4DF',
  },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: M3Shape.cornerFull,
  },
});
