import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { Colors, Radius, Shadows, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getDashboardStats } from '../database/db';
import { formatCurrency, formatDateTime } from '../utils/format';

export default function DashboardScreen() {
  const { refreshTrigger } = useApp();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const data = await getDashboardStats();
      setStats(data);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats, refreshTrigger])
  );

  if (loading && !stats) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Core Sales Tracker" subtitle="Business Overview" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const s = stats || {
    todaySalesCount: 0,
    todayRevenue: 0,
    todayProfit: 0,
    totalSales: 0,
    totalRevenue: 0,
    totalProfit: 0,
    productCount: 0,
    lowStockCount: 0,
    customerCount: 0,
    totalReceivable: 0,
    recentSales: [],
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Core Sales Tracker"
        subtitle="Smart Sales & Inventory"
        rightElement={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable style={styles.newSalePill} onPress={() => router.push('/sales')}>
              <Text style={styles.newSalePillText}>+ New Sale</Text>
            </Pressable>
            <Pressable
              style={{ padding: 6, backgroundColor: Colors.surfaceMuted, borderRadius: Radius.full }}
              onPress={() => router.push('/profile')}
            >
              <Ionicons name="person-circle-outline" size={24} color={Colors.primary} />
            </Pressable>
          </View>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadStats(true)} />
        }
      >
        {/* Today's Performance Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>TODAY'S REVENUE</Text>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{s.todaySalesCount} sales today</Text>
            </View>
          </View>
          <Text style={styles.heroValue}>{formatCurrency(s.todayRevenue)}</Text>
          <View style={styles.heroDivider} />
          <View style={styles.heroBottom}>
            <View>
              <Text style={styles.heroSubLabel}>Est. Profit Today</Text>
              <Text style={styles.heroSubValue}>{formatCurrency(s.todayProfit)}</Text>
            </View>
            <View style={styles.heroRight}>
              <Text style={styles.heroSubLabel}>Customer Credit Due</Text>
              <Text style={styles.heroSubValue}>{formatCurrency(s.totalReceivable)}</Text>
            </View>
          </View>
        </View>

        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Revenue</Text>
            <Text style={styles.kpiValue}>{formatCurrency(s.totalRevenue)}</Text>
            <Text style={styles.kpiHint}>{s.totalSales} all-time sales</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Products</Text>
            <Text style={styles.kpiValue}>{s.productCount}</Text>
            <Text style={styles.kpiHint}>{s.customerCount} customers</Text>
          </View>

          <Pressable
            style={[
              styles.kpiCard,
              s.lowStockCount > 0 && styles.kpiCardAlert,
            ]}
            onPress={() => router.push('/alerts')}
          >
            <Text style={styles.kpiLabel}>Low Stock Alerts</Text>
            <Text
              style={[
                styles.kpiValue,
                s.lowStockCount > 0 ? styles.textDanger : styles.textSuccess,
              ]}
            >
              {s.lowStockCount}
            </Text>
            <Text style={styles.kpiHint}>
              {s.lowStockCount > 0 ? 'Tap to restock' : 'All stock healthy'}
            </Text>
          </Pressable>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>All-Time Profit</Text>
            <Text style={[styles.kpiValue, styles.textSuccess]}>
              {formatCurrency(s.totalProfit)}
            </Text>
            <Text style={styles.kpiHint}>Gross estimate</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/sales')}>
            <Text style={styles.actionIcon}>+</Text>
            <Text style={styles.actionText}>Record Sale</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/inventory')}>
            <Text style={styles.actionIcon}>▣</Text>
            <Text style={styles.actionText}>Inventory</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/customers')}>
            <Text style={styles.actionIcon}>◎</Text>
            <Text style={styles.actionText}>Customers</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/history')}>
            <Text style={styles.actionIcon}>≡</Text>
            <Text style={styles.actionText}>History</Text>
          </Pressable>
        </View>

        {/* Recent Sales */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Sales</Text>
          <Pressable onPress={() => router.push('/history')}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {s.recentSales.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No sales recorded yet</Text>
            <Text style={styles.emptySub}>
              Tap "+ New Sale" to record your first transaction.
            </Text>
          </View>
        ) : (
          s.recentSales.map((sale) => (
            <Pressable
              key={sale.id}
              style={styles.saleRow}
              onPress={() => router.push('/history')}
            >
              <View style={styles.saleInfo}>
                <Text style={styles.saleCustomer}>
                  {sale.customer_name || 'Walk-in Customer'}
                </Text>
                <Text style={styles.saleMeta}>
                  #{sale.id} • {sale.item_count} item{sale.item_count === 1 ? '' : 's'} •{' '}
                  {formatDateTime(sale.created_at)}
                </Text>
              </View>
              <View style={styles.saleRight}>
                <Text style={styles.saleAmount}>{formatCurrency(sale.total_amount)}</Text>
                <View
                  style={[
                    styles.payBadge,
                    sale.payment_type === 'credit' ? styles.payCredit : styles.payCash,
                  ]}
                >
                  <Text
                    style={[
                      styles.payBadgeText,
                      sale.payment_type === 'credit'
                        ? styles.payCreditText
                        : styles.payCashText,
                    ]}
                  >
                    {sale.payment_type === 'credit' ? 'Credit' : 'Cash'}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  newSalePill: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  newSalePillText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    color: Colors.primaryBorder,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  heroBadgeText: { color: Colors.white, fontSize: 11, fontWeight: '600' },
  heroValue: {
    color: Colors.white,
    fontSize: 30,
    fontWeight: '800',
    marginTop: Spacing.xs,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: Spacing.md,
  },
  heroBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  heroRight: { alignItems: 'flex-end' },
  heroSubLabel: { color: Colors.primaryBorder, fontSize: 11, fontWeight: '500' },
  heroSubValue: { color: Colors.white, fontSize: 15, fontWeight: '700', marginTop: 2 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  kpiCard: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  kpiCardAlert: {
    borderColor: Colors.dangerBorder,
    backgroundColor: Colors.dangerLight,
  },
  kpiLabel: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  kpiHint: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  textDanger: { color: Colors.danger },
  textSuccess: { color: Colors.success },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  seeAll: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  actionBtn: {
    width: '23%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  actionIcon: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  actionText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  emptySub: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  saleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  saleInfo: { flex: 1, paddingRight: Spacing.sm },
  saleCustomer: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  saleMeta: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  saleRight: { alignItems: 'flex-end' },
  saleAmount: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  payBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginTop: 4,
  },
  payCash: { backgroundColor: Colors.successLight },
  payCredit: { backgroundColor: Colors.warningLight },
  payBadgeText: { fontSize: 10, fontWeight: '700' },
  payCashText: { color: Colors.success },
  payCreditText: { color: Colors.warning },
});
