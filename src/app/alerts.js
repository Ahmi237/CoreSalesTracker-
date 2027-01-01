import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { ScreenHeader } from '../components/ScreenHeader';
import { Colors, Radius, Shadows, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getLowStockProducts, updateProduct } from '../database/db';
import { formatCurrency } from '../utils/format';

export default function AlertsScreen() {
  const { refreshTrigger, triggerRefresh } = useApp();
  const [alerts, setAlerts] = useState([]);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await getLowStockProducts();
      setAlerts(data);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlerts();
    }, [loadAlerts, refreshTrigger])
  );

  const handleQuickRestock = async (product) => {
    try {
      await updateProduct(product.id, {
        name: product.name,
        category: product.category,
        purchaseCost: product.purchase_cost,
        sellingPrice: product.selling_price,
        stockQty: product.stock_qty + 10,
        lowStockLimit: product.low_stock_limit,
      });
      triggerRefresh();
      await loadAlerts();
      Alert.alert('Restocked', `Added 10 units to "${product.name}".`);
    } catch (err) {
      Alert.alert('Error', err?.message || 'Could not restock product.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Low Stock Alerts"
        subtitle={
          alerts.length > 0
            ? `${alerts.length} product${alerts.length === 1 ? '' : 's'} need restocking`
            : 'All stock levels are healthy'
        }
      />

      <FlatList
        data={alerts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyBadge}>✓</Text>
            <Text style={styles.emptyTitle}>All Stock Healthy!</Text>
            <Text style={styles.emptySub}>
              No products are currently below their low-stock threshold.
            </Text>
            <Pressable
              style={styles.emptyBtn}
              onPress={() => router.push('/inventory')}
            >
              <Text style={styles.emptyBtnText}>View Inventory</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>
                  {item.category || 'General'} • {formatCurrency(item.selling_price)}
                </Text>
              </View>
              <View style={styles.stockBadge}>
                <Text style={styles.stockBadgeText}>
                  {item.stock_qty} / {item.low_stock_limit} min
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable
                style={styles.restockBtn}
                onPress={() => handleQuickRestock(item)}
              >
                <Text style={styles.restockBtnText}>+ Restock 10</Text>
              </Pressable>
              <Pressable
                style={styles.invBtn}
                onPress={() => router.push('/inventory')}
              >
                <Text style={styles.invBtnText}>Open Inventory</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  listContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.lg,
  },
  emptyBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.successLight,
    color: Colors.success,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  emptySub: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
  },
  emptyBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.dangerBorder,
    ...Shadows.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  cardInfo: { flex: 1, paddingRight: Spacing.sm },
  name: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  meta: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  stockBadge: {
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  stockBadgeText: { color: Colors.danger, fontSize: 11, fontWeight: '700' },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.sm,
  },
  restockBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  restockBtnText: { color: Colors.white, fontWeight: '700', fontSize: 12 },
  invBtn: {
    flex: 1,
    backgroundColor: Colors.surfaceMuted,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  invBtnText: { color: Colors.textSecondary, fontWeight: '700', fontSize: 12 },
});
