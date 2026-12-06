import React from 'react';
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
import {
  formatCurrency,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
} from '@/data/mockData';

export default function DashboardScreen() {
  const todaysSales = INITIAL_SALES.filter((sale) => sale.isToday);
  const todaysRevenue = todaysSales.reduce((sum, s) => sum + s.total, 0);
  const todaysProfit = todaysSales.reduce((sum, s) => sum + s.estimatedProfit, 0);
  const lowStockProducts = INITIAL_PRODUCTS.filter(
    (p) => p.stockQty <= p.lowStockLimit
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Core Sales Tracker"
        subtitle="Daily Business Summary"
        rightElement={
          <View style={styles.datePill}>
            <Text style={styles.datePillText}>Today</Text>
          </View>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Today&apos;s Overview</Text>
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Today&apos;s Sales</Text>
            <Text style={styles.kpiValue}>{todaysSales.length}</Text>
            <Text style={styles.kpiHint}>Completed bills</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Today&apos;s Revenue</Text>
            <Text style={[styles.kpiValue, styles.primaryText]}>
              {formatCurrency(todaysRevenue)}
            </Text>
            <Text style={styles.kpiHint}>Gross total</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Estimated Profit</Text>
            <Text style={[styles.kpiValue, styles.successText]}>
              {formatCurrency(todaysProfit)}
            </Text>
            <Text style={styles.kpiHint}>Sale minus cost</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.kpiCard,
              lowStockProducts.length > 0 && styles.alertCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/alerts' as Href)}
          >
            <Text style={styles.kpiLabel}>Low-Stock Items</Text>
            <Text
              style={[
                styles.kpiValue,
                lowStockProducts.length > 0 ? styles.warningText : styles.successText,
              ]}
            >
              {lowStockProducts.length}
            </Text>
            <Text style={styles.kpiHint}>Tap to restock →</Text>
          </Pressable>
        </View>

        {lowStockProducts.length > 0 ? (
          <Pressable
            style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
            onPress={() => router.push('/alerts' as Href)}
          >
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>
                {lowStockProducts.length} products need restocking
              </Text>
              <Text style={styles.bannerSubtitle}>
                {lowStockProducts
                  .slice(0, 2)
                  .map((p) => p.name)
                  .join(', ')}
                {lowStockProducts.length > 2 ? ' & more' : ''}
              </Text>
            </View>
            <Text style={styles.bannerAction}>View</Text>
          </Pressable>
        ) : null}

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.actionPrimary,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/sales' as Href)}
          >
            <Text style={styles.actionPrimaryText}>+ Record Sale</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            onPress={() => router.push('/inventory' as Href)}
          >
            <Text style={styles.actionBtnText}>Manage Stock</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            onPress={() => router.push('/customers' as Href)}
          >
            <Text style={styles.actionBtnText}>Customers</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Sales</Text>
          <Pressable onPress={() => router.push('/history' as Href)}>
            <Text style={styles.linkText}>View All →</Text>
          </Pressable>
        </View>

        <View style={styles.listCard}>
          {INITIAL_SALES.slice(0, 4).map((sale, index) => {
            const totalItems = sale.items.reduce((sum, i) => sum + i.quantity, 0);
            const isCredit = sale.paymentStatus === 'Credit';
            return (
              <Pressable
                key={sale.id}
                style={({ pressed }) => [
                  styles.saleRow,
                  index > 0 && styles.rowBorder,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push('/history' as Href)}
              >
                <View style={styles.saleLeft}>
                  <View style={styles.saleTitleRow}>
                    <Text style={styles.saleId}>{sale.id}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        isCredit ? styles.creditBadge : styles.paidBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          isCredit ? styles.creditText : styles.paidText,
                        ]}
                      >
                        {sale.paymentStatus}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.saleMeta}>
                    {sale.customerName} • {totalItems} item{totalItems > 1 ? 's' : ''} •{' '}
                    {sale.date}, {sale.time}
                  </Text>
                </View>

                <Text style={styles.saleAmount}>{formatCurrency(sale.total)}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  datePill: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  datePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  kpiCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  alertCard: {
    borderColor: '#FDE68A',
    backgroundColor: '#FFFBEB',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 6,
  },
  kpiHint: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
  primaryText: {
    color: Colors.primary,
  },
  successText: {
    color: Colors.success,
  },
  warningText: {
    color: Colors.warning,
  },
  banner: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.warningLight,
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: Radius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTextWrap: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#B45309',
    marginTop: 2,
  },
  bannerAction: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionPrimaryText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  actionBtnText: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  saleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saleLeft: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  saleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  saleId: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  paidBadge: {
    backgroundColor: Colors.successLight,
  },
  creditBadge: {
    backgroundColor: Colors.dangerLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paidText: {
    color: Colors.success,
  },
  creditText: {
    color: Colors.danger,
  },
  saleMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
  },
  saleAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
});
