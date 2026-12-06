import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Radius, Spacing } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  formatCurrency,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
} from '../data/mockData';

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

          <TouchableOpacity
            style={[
              styles.kpiCard,
              lowStockProducts.length > 0 && styles.alertCard,
            ]}
            activeOpacity={0.75}
            onPress={() => router.push('/alerts')}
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
          </TouchableOpacity>
        </View>

        {lowStockProducts.length > 0 ? (
          <TouchableOpacity
            style={styles.banner}
            activeOpacity={0.75}
            onPress={() => router.push('/alerts')}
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
          </TouchableOpacity>
        ) : null}

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionPrimary]}
            activeOpacity={0.8}
            onPress={() => router.push('/sales')}
          >
            <Text style={styles.actionPrimaryText}>+ Record Sale</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/inventory')}
          >
            <Text style={styles.actionBtnText}>Manage Stock</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/customers')}
          >
            <Text style={styles.actionBtnText}>Customers</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Sales</Text>
          <TouchableOpacity onPress={() => router.push('/history')}>
            <Text style={styles.linkText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listCard}>
          {INITIAL_SALES.slice(0, 4).map((sale, index) => {
            const totalItems = sale.items.reduce((sum, i) => sum + i.quantity, 0);
            const isCredit = sale.paymentStatus === 'Credit';
            return (
              <TouchableOpacity
                key={sale.id}
                style={[styles.saleRow, index > 0 && styles.rowBorder]}
                activeOpacity={0.75}
                onPress={() => router.push('/history')}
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
              </TouchableOpacity>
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    width: '47%',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
    color: '#92400E',
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#B45309',
    marginTop: 2,
  },
  bannerAction: {
    fontSize: 13,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
});
