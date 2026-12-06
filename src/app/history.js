import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { formatCurrency, INITIAL_SALES } from '../data/mockData';

export default function SalesHistoryScreen() {
  const [filter, setFilter] = useState('All');
  const [selectedSale, setSelectedSale] = useState(null);

  const filteredSales = INITIAL_SALES.filter((sale) => {
    if (filter === 'Today') return sale.isToday;
    if (filter === 'Paid') return sale.paymentStatus === 'Paid';
    if (filter === 'Credit') return sale.paymentStatus === 'Credit';
    return true;
  });

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalProfit = filteredSales.reduce(
    (sum, s) => sum + s.estimatedProfit,
    0
  );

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
            {formatCurrency(totalRevenue)}
          </Text>
          <Text style={styles.summaryLabel}>Total Amount</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, styles.successText]}>
            {formatCurrency(totalProfit)}
          </Text>
          <Text style={styles.summaryLabel}>Est. Profit</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {['All', 'Today', 'Paid', 'Credit'].map((tab) => {
          const active = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(tab)}
            >
              <Text
                style={[styles.filterText, active && styles.filterTextActive]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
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
            <TouchableOpacity
              key={sale.id}
              style={styles.card}
              activeOpacity={0.78}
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
            </TouchableOpacity>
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

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setSelectedSale(null)}
                >
                  <Text style={styles.closeBtnText}>Close</Text>
                </TouchableOpacity>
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  paidBadge: { backgroundColor: Colors.successLight },
  creditBadge: { backgroundColor: Colors.dangerLight },
  badgeText: { fontSize: 11, fontWeight: 'bold' },
  paidText: { color: Colors.success },
  creditText: { color: Colors.danger },
  saleTotal: {
    fontSize: 16,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  modalSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 3,
  },
  itemsHeader: {
    fontSize: 13,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  profitLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  profitValue: {
    fontSize: 13,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
  },
});
