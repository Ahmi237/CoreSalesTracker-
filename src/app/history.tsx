import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  formatCurrency,
  INITIAL_SALES,
  SaleRecord,
} from '@/data/mockData';

type HistoryFilter = 'All' | 'Today' | 'Paid' | 'Credit';

export default function SalesHistoryScreen() {
  const [filter, setFilter] = useState<HistoryFilter>('All');
  const [selectedSale, setSelectedSale] = useState<SaleRecord | null>(null);

  const filteredSales = useMemo(() => {
    return INITIAL_SALES.filter((sale) => {
      if (filter === 'Today') return sale.isToday;
      if (filter === 'Paid') return sale.paymentStatus === 'Paid';
      if (filter === 'Credit') return sale.paymentStatus === 'Credit';
      return true;
    });
  }, [filter]);

  const totals = useMemo(() => {
    return filteredSales.reduce(
      (acc, sale) => ({
        revenue: acc.revenue + sale.total,
        profit: acc.profit + sale.estimatedProfit,
      }),
      { revenue: 0, profit: 0 }
    );
  }, [filteredSales]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Sales History"
        subtitle="Saved sales & transaction details"
      />

      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryVal}>{filteredSales.length}</Text>
          <Text style={styles.summaryLabel}>Sales</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, styles.primaryText]}>
            {formatCurrency(totals.revenue)}
          </Text>
          <Text style={styles.summaryLabel}>Total Amount</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, styles.successText]}>
            {formatCurrency(totals.profit)}
          </Text>
          <Text style={styles.summaryLabel}>Est. Profit</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['All', 'Today', 'Paid', 'Credit'] as HistoryFilter[]).map((tab) => {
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
        {filteredSales.map((sale) => {
          const isCredit = sale.paymentStatus === 'Credit';
          const itemCount = sale.items.reduce((sum, i) => sum + i.quantity, 0);

          return (
            <Pressable
              key={sale.id}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              onPress={() => setSelectedSale(sale)}
            >
              <View style={styles.cardTop}>
                <View style={styles.idRow}>
                  <Text style={styles.saleId}>{sale.id}</Text>
                  <View
                    style={[
                      styles.badge,
                      isCredit ? styles.creditBadge : styles.paidBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isCredit ? styles.creditText : styles.paidText,
                      ]}
                    >
                      {sale.paymentStatus}
                    </Text>
                  </View>
                </View>

                <Text style={styles.saleTotal}>
                  {formatCurrency(sale.total)}
                </Text>
              </View>

              <View style={styles.cardBottom}>
                <Text style={styles.metaText}>
                  {sale.customerName} • {itemCount} item{itemCount > 1 ? 's' : ''}
                </Text>
                <Text style={styles.dateText}>
                  {sale.date}, {sale.time}
                </Text>
              </View>

              <Text style={styles.tapHint}>Tap to view bill items →</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Modal
        visible={selectedSale !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedSale(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {selectedSale ? (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>{selectedSale.id}</Text>
                    <Text style={styles.modalSub}>
                      {selectedSale.date}, {selectedSale.time} •{' '}
                      {selectedSale.customerName}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.badge,
                      selectedSale.paymentStatus === 'Credit'
                        ? styles.creditBadge
                        : styles.paidBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        selectedSale.paymentStatus === 'Credit'
                          ? styles.creditText
                          : styles.paidText,
                      ]}
                    >
                      {selectedSale.paymentStatus}
                    </Text>
                  </View>
                </View>

                <Text style={styles.itemsHeader}>Items Sold</Text>
                <ScrollView style={styles.itemsScroll}>
                  {selectedSale.items.map((item) => (
                    <View key={item.productId} style={styles.itemRow}>
                      <View style={styles.itemLeft}>
                        <Text style={styles.itemName}>{item.productName}</Text>
                        <Text style={styles.itemSub}>
                          {item.quantity} × {formatCurrency(item.unitPrice)}
                        </Text>
                      </View>
                      <Text style={styles.itemLineTotal}>
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </Text>
                    </View>
                  ))}
                </ScrollView>

                <View style={styles.totalsBox}>
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Bill Total</Text>
                    <Text style={styles.totalValue}>
                      {formatCurrency(selectedSale.total)}
                    </Text>
                  </View>
                  <View style={styles.totalRow}>
                    <Text style={styles.profitLabel}>Estimated Profit</Text>
                    <Text style={styles.profitValue}>
                      {formatCurrency(selectedSale.estimatedProfit)}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={styles.closeBtn}
                  onPress={() => setSelectedSale(null)}
                >
                  <Text style={styles.closeBtnText}>Close</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  summaryStrip: {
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
  summaryVal: {
    fontSize: 16,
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
  primaryText: { color: Colors.primary },
  successText: { color: Colors.success },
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 6,
  },
  pressed: {
    opacity: 0.78,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  saleId: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  paidBadge: { backgroundColor: Colors.successLight },
  creditBadge: { backgroundColor: Colors.dangerLight },
  badgeText: { fontSize: 11, fontWeight: '700' },
  paidText: { color: Colors.success },
  creditText: { color: Colors.danger },
  saleTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 3,
  },
  itemsHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  itemsScroll: {
    maxHeight: 220,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceMuted,
  },
  itemLeft: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemLineTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalsBox: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
    gap: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  profitLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  profitValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
  closeBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
