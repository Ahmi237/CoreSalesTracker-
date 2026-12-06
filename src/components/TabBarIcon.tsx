import React from 'react';
import { ColorValue, StyleSheet, Text, View } from 'react-native';

interface TabBarIconProps {
  symbol: string;
  color: ColorValue;
  badgeCount?: number;
}

export function TabBarIcon({ symbol, color, badgeCount }: TabBarIconProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.icon, { color }]}>{symbol}</Text>
      {badgeCount && badgeCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeCount > 9 ? '9+' : badgeCount}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 24,
  },
  icon: {
    fontSize: 18,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
