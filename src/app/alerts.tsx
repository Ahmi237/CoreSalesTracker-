import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, router } from 'expo-router';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { formatCurrency, INITIAL_PRODUCTS } from '@/data/mockData';

type AlertFilter = 'All' | 'Out of Stock' | 'Low Stock';

export default function AlertsScreen() {
  const [filter, setFilter] = useState<AlertFilter>('All');

  const alertProducts = useMemo(() => {
    return INITIAL_PRODUCTS.filter((p) => p.stockQty <= p.lowStockLimit).sort(
      (a, b) => a.stockQty - b.stockQty
    );
  }, []);

  const outOfStockCount = useMemo(
    () => alertProducts.filter((p) => p.stockQty === 0).length,
    [alertProducts]
  );

  const filteredAlerts = useMemo(() => {
    if (filter === 'Out of Stock') {
      return alertProducts.filter((p) => p.stockQty === 0);
    }
    if (filter === 'Low Stock') {
      return alertProducts.filter((p) => p.stockQty > 0);
    }
    return alertProducts;
  }, [alertProducts, filter]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Low-Stock Alerts"
        subtitle="Tap an alert to open Inventory"
      />

      <View style={styles.summaryBanner}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNum}>{alertProducts.length}</Text>
          <Text style={styles.summaryLabel}>Total Alerts</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, styles.dangerText]}>
            {outOfStockCount}
          </Text>
          <Text style={styles.summaryLabel}>Out of Stock</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, styles.warningText]}>
            {alertProducts.length - outOfStockCount}
          </Text>
          <Text style={styles.summaryLabel}>Low Stock</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['All', 'Out of Stock', 'Low Stock'] as AlertFilter[]).map((tab) => {
          const active = filter === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(tab)}
            >
              <Text
                style={[styles.filterText, active && styles.filterTextActive]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredAlerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>All stocked up!</Text>
            <Text style={styles.emptySubtitle}>
              No products match this alert filter right now.
            </Text>
          </View>
        ) : (
          filteredAlerts.map((product) => {
            const isOut = product.stockQty === 0;
            const deficit = Math.max(1, product.lowStockLimit - product.stockQty);
            const ratio = Math.min(
              1,
              product.lowStockLimit > 0
                ? product.stockQty / product.lowStockLimit
                : 0
            );

            return (
              <Pressable
                key={product.id}
                style={({ pressed }) => [
                  styles.card,
                  isOut ? styles.cardDanger : styles.cardWarning,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push('/inventory' as Href)}
              >
                <View style={styles.cardTop}>
                  <View style={styles.titleWrap}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <Text style={styles.categoryText}>
                      {product.category} • Cost: {formatCurrency(product.purchaseCost)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.badge,
                      isOut ? styles.badgeDanger : styles.badgeWarning,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isOut ? styles.dangerText : styles.warningText,
                      ]}
                    >
                      {isOut ? 'Out of Stock' : 'Low Stock'}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(ratio * 100)}%`,
                        backgroundColor: isOut ? Colors.danger : Colors.warning,
                      },
                    ]}
                  />
                </View>

                <View style={styles.cardBottom}>
                  <Text style={styles.stockInfo}>
                    In Stock: <Text style={styles.bold}>{product.stockQty}</Text> / Min:{' '}
                    <Text style={styles.bold}>{product.lowStockLimit}</Text>
                  </Text>
                  <Text style={styles.restockLink}>
                    Need {deficit}+ • Restock →
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  summaryBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: Spacing.sm,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNum: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  dangerText: { color: Colors.danger },
  warningText: { color: Colors.warning },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardDanger: {
    borderColor: Colors.border,
    borderLeftColor: Colors.danger,
  },
  cardWarning: {
    borderColor: Colors.border,
    borderLeftColor: Colors.warning,
  },
  pressed: {
    opacity: 0.78,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  titleWrap: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  categoryText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  badgeDanger: { backgroundColor: Colors.dangerLight },
  badgeWarning: { backgroundColor: Colors.warningLight },
  badgeText: { fontSize: 11, fontWeight: '700' },
  progressTrack: {
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockInfo: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  restockLink: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
});
