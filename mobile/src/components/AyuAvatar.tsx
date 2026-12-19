import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useNativeDriverSafe } from '../theme/webStyles';

export type AyuMood = 'idle' | 'active' | 'thinking';

export function AyuAvatar({
  size = 44,
  mood = 'idle',
}: {
  size?: number;
  mood?: AyuMood;
}) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (mood === 'idle') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: mood === 'thinking' ? 750 : 1200,
          useNativeDriver: useNativeDriverSafe,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: mood === 'thinking' ? 750 : 1200,
          useNativeDriver: useNativeDriverSafe,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [mood, pulse]);

  const badgeSize = Math.max(9, Math.round(size * 0.24));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {mood !== 'idle' ? (
        <Animated.View
          style={[
            styles.halo,
            {
              width: size + 8,
              height: size + 8,
              borderRadius: (size + 8) / 2,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
              transform: [
                { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.18] }) },
              ],
            },
          ]}
        />
      ) : null}
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id="ayuBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#0D2B4E" />
            <Stop offset="1" stopColor="#0A6C86" />
          </LinearGradient>
          <LinearGradient id="ayuVisor" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#00D4FF" />
            <Stop offset="1" stopColor="#7AEBFF" />
          </LinearGradient>
        </Defs>
        {/* Outer Avatar Circle */}
        <Circle cx="32" cy="32" r="30" fill="url(#ayuBg)" stroke="#00D4FF" strokeWidth="2" />
        {/* Shoulders / Maritime Collar */}
        <Path
          d="M 14 54 C 16 44, 24 41, 32 41 C 40 41, 48 44, 50 54"
          fill="#153E6C"
        />
        <Path
          d="M 24 42 L 32 49 L 40 42"
          fill="none"
          stroke="#00D4FF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Head */}
        <Path
          d="M 20 30 C 20 19, 25 14, 32 14 C 39 14, 44 19, 44 30 C 44 36, 39 40, 32 40 C 25 40, 20 36, 20 30 Z"
          fill="#F9D5BD"
        />
        {/* Hijab / Sleek Hair Frame */}
        <Path
          d="M 16 32 C 16 17, 23 11, 32 11 C 41 11, 48 17, 48 32 C 48 37, 46 41, 44 43 L 42 30 C 42 21, 38 17, 32 17 C 26 17, 22 21, 22 30 L 20 43 C 18 41, 16 37, 16 32 Z"
          fill="#0D2B4E"
        />
        {/* Cyan Headset / Smart Band */}
        <Path
          d="M 17 26 C 17 16, 24 11, 32 11 C 40 11, 47 16, 47 26"
          fill="none"
          stroke="url(#ayuVisor)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <Rect x="14.5" y="25" width="4" height="8" rx="2" fill="#00D4FF" />
        <Rect x="45.5" y="25" width="4" height="8" rx="2" fill="#00D4FF" />
        {/* Expressive Eyes & Smile */}
        <Circle cx="27.5" cy="28" r="2.1" fill="#0D2B4E" />
        <Circle cx="36.5" cy="28" r="2.1" fill="#0D2B4E" />
        <Circle cx="28.2" cy="27.3" r="0.7" fill="#FFFFFF" />
        <Circle cx="37.2" cy="27.3" r="0.7" fill="#FFFFFF" />
        <Circle cx="24" cy="31.5" r="2" fill="#FF6B6B" opacity="0.35" />
        <Circle cx="40" cy="31.5" r="2" fill="#FF6B6B" opacity="0.35" />
        <Path
          d="M 27.5 33 C 29.2 35.4, 34.8 35.4, 36.5 33"
          fill="none"
          stroke="#0D2B4E"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Subtle Headset Mic */}
        <Path
          d="M 46 31 Q 44 37, 36 36"
          fill="none"
          stroke="#00D4FF"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </Svg>
      {mood !== 'idle' ? (
        <View
          style={[
            styles.onlineDot,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              backgroundColor: mood === 'thinking' ? '#F59E0B' : '#22C55E',
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  halo: {
    position: 'absolute',
    backgroundColor: '#00D4FF',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
