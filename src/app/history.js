import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ScreenHeader } from '../components/ScreenHeader';
import { Colors, Radius, Shadows, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getSaleDetails, getSalesHistory } from '../database/db';
import { formatCurrency, formatDateTime } from '../utils/format';

export default function HistoryScreen() {
  const { refreshTrigger } = useApp();
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getSalesHistory();
      setSales(data);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory, refreshTrigger])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter(
      (s) =>
        (s.customer_name || 'walk-in').toLowerCase().includes(q) ||
        String(s.id).includes(q)
    );
  }, [sales, search]);

  const openDetails = async (saleId) => {
    try {
      const details = await getSaleDetails(saleId);
      if (details) {
        setSelectedSale(details);
        setDetailOpen(true);
      }
    } catch {
      // ignore
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Sales History"
        subtitle={`${sales.length} completed transaction${sales.length === 1 ? '' : 's'}`}
      />

      <TextInput
        style={styles.searchInput}
        placeholder="Search by customer name or sale #..."
        placeholderTextColor={Colors.textLight}
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No sales history yet</Text>
            <Text style={styles.emptySub}>
              Completed sales will appear here with full item details.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => openDetails(item.id)}>
            <View style={styles.cardLeft}>
              <Text style={styles.saleTitle}>
                Sale #{item.id} • {item.customer_name || 'Walk-in Customer'}
              </Text>
              <Text style={styles.saleMeta}>
                {item.item_count} item{item.item_count === 1 ? '' : 's'} •{' '}
                {formatDateTime(item.created_at)}
              </Text>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.amount}>{formatCurrency(item.total_amount)}</Text>
              <View
                style={[
                  styles.badge,
                  item.payment_type === 'credit' ? styles.badgeCredit : styles.badgeCash,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    item.payment_type === 'credit'
                      ? styles.textWarning
                      : styles.textSuccess,
                  ]}
                >
                  {item.payment_type === 'credit' ? 'Credit' : 'Cash'}
                </Text>
              </View>
            </View>
          </Pressable>
        )}
      />

      {/* Sale Details Modal */}
      <Modal
        visible={detailOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setDetailOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Sale #{selectedSale?.id} Details</Text>
            <Text style={styles.modalSub}>
              Customer: {selectedSale?.customer_name || 'Walk-in Customer'}
            </Text>
            <Text style={styles.modalSub}>
              Date: {formatDateTime(selectedSale?.created_at)}
            </Text>

            <View style={styles.divider} />
            <Text style={styles.itemsHeader}>Purchased Items</Text>
            <ScrollView style={styles.itemsList}>
              {(selectedSale?.items || []).map((it) => (
                <View key={it.id} style={styles.itemRow}>
                  <View style={styles.itemLeft}>
                    <Text style={styles.itemName}>{it.product_name}</Text>
                    <Text style={styles.itemMeta}>
                      {it.quantity} × {formatCurrency(it.unit_price)}
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>{formatCurrency(it.subtotal)}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Amount</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(selectedSale?.total_amount)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Paid Amount</Text>
              <Text style={styles.summarySubValue}>
                {formatCurrency(selectedSale?.paid_amount)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Est. Profit</Text>
              <Text style={[styles.summarySubValue, styles.textSuccess]}>
                {formatCurrency(selectedSale?.estimated_profit)}
              </Text>
            </View>

            <Pressable
              style={styles.closeBtn}
              onPress={() => setDetailOpen(false)}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  searchInput: {
    margin: Spacing.lg,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  listContent: { padding: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.xxxl },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  emptySub: { fontSize: 13, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
  card: {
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
  cardLeft: { flex: 1, paddingRight: Spacing.sm },
  saleTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  saleMeta: { fontSize: 11, color: Colors.textMuted, marginTop: 3 },
  cardRight: { alignItems: 'flex-end' },
  amount: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, marginTop: 4 },
  badgeCash: { backgroundColor: Colors.successLight },
  badgeCredit: { backgroundColor: Colors.warningLight },
  badgeText: { fontSize: 10, fontWeight: '700' },
  textSuccess: { color: Colors.success },
  textWarning: { color: Colors.warning },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  modalSub: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  itemsHeader: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
  itemsList: { maxHeight: 200 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  itemLeft: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  itemMeta: { fontSize: 11, color: Colors.textMuted },
  itemTotal: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  summaryValue: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  summarySubValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  closeBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  closeBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
});
