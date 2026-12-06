import React from 'react';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../constants/theme';
import { TabBarIcon } from '../components/TabBarIcon';
import { INITIAL_PRODUCTS } from '../data/mockData';

export default function RootLayout() {
  const lowStockCount = INITIAL_PRODUCTS.filter(
    (p) => p.stockQty <= p.lowStockLimit
  ).length;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.border,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <TabBarIcon symbol="⌂" color={color} />,
          }}
        />
        <Tabs.Screen
          name="sales"
          options={{
            title: 'Sales',
            tabBarIcon: ({ color }) => <TabBarIcon symbol="+" color={color} />,
          }}
        />
        <Tabs.Screen
          name="inventory"
          options={{
            title: 'Stock',
            tabBarIcon: ({ color }) => <TabBarIcon symbol="▣" color={color} />,
          }}
        />
        <Tabs.Screen
          name="customers"
          options={{
            title: 'Clients',
            tabBarIcon: ({ color }) => <TabBarIcon symbol="◎" color={color} />,
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: 'History',
            tabBarIcon: ({ color }) => <TabBarIcon symbol="≡" color={color} />,
          }}
        />
        <Tabs.Screen
          name="alerts"
          options={{
            title: 'Alerts',
            tabBarIcon: ({ color }) => (
              <TabBarIcon symbol="!" color={color} badgeCount={lowStockCount} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}
