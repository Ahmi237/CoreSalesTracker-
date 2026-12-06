import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, router } from 'expo-router';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  formatCurrency,
  INITIAL_CUSTOMERS,
  INITIAL_PRODUCTS,
} from '@/data/mockData';

export default function SalesScreen() {
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({
    p1: 2,
    p3: 1,
  });
  const [paymentStatus, setPaymentStatus] = useState<'Paid' | 'Credit'>('Paid');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    INITIAL_CUSTOMERS[0].id
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return INITIAL_PRODUCTS;
    return INITIAL_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
  }, [search]);

  const billSummary = useMemo(() => {
    let itemCount = 0;
    let total = 0;
    let profit = 0;

    for (const product of INITIAL_PRODUCTS) {
      const qty = quantities[product.id] ?? 0;
      if (qty > 0) {
        itemCount += qty;
        total += product.sellingPrice * qty;
        profit += (product.sellingPrice - product.purchaseCost) * qty;
      }
    }
    return { itemCount, total, profit };
  }, [quantities]);

  const updateQty = (productId: string, delta: number, maxStock: number) => {
    setQuantities((prev) => {
      const current = prev[productId] ?? 0;
      const next = Math.max(0, Math.min(maxStock, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleSaveSale = () => {
    if (billSummary.itemCount === 0) {
      Alert.alert('Empty Bill', 'Please select at least one product to record a sale.');
      return;
    }

    const customer =
      paymentStatus === 'Credit'
        ? INITIAL_CUSTOMERS.find((c) => c.id === selectedCustomerId)?.name ?? 'Customer'
        : 'Walk-in Customer';

    Alert.alert(
      'Sale Preview Saved',
      `Customer: ${customer}\nPayment: ${paymentStatus}\nItems: ${billSummary.itemCount}\nTotal: ${formatCurrency(
        billSummary.total
      )}\n\n(Static screen preview — local SQLite saving will be added next.)`,
      [
        {
          text: 'OK',
          onPress: () => setQuantities({}),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Record a Sale"
        subtitle="Select products & quantities"
        rightElement={
          billSummary.itemCount > 0 ? (
            <Pressable
              style={styles.clearBtn}
              onPress={() => setQuantities({})}
            >
              <Text style={styles.clearBtnText}>Clear</Text>
            </Pressable>
          ) : null
        }
      />

      <View style={styles.topControls}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products by name or category..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.paymentRow}>
          <Pressable
            style={[
              styles.paymentTab,
              paymentStatus === 'Paid' && styles.paymentTabActive,
            ]}
            onPress={() => setPaymentStatus('Paid')}
          >
            <Text
              style={[
                styles.paymentTabText,
                paymentStatus === 'Paid' && styles.paymentTabTextActive,
              ]}
            >
              Cash (Paid)
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.paymentTab,
              paymentStatus === 'Credit' && styles.paymentTabCredit,
            ]}
            onPress={() => setPaymentStatus('Credit')}
          >
            <Text
              style={[
                styles.paymentTabText,
                paymentStatus === 'Credit' && styles.paymentTabCreditText,
              ]}
            >
              Credit (Udhar)
            </Text>
          </Pressable>
        </View>

        {paymentStatus === 'Credit' ? (
          <View style={styles.customerPicker}>
            <View style={styles.customerHeader}>
              <Text style={styles.customerLabel}>Select Customer:</Text>
              <Pressable onPress={() => router.push('/customers' as Href)}>
                <Text style={styles.manageLink}>Manage Customers →</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.customerChips}
            >
              {INITIAL_CUSTOMERS.map((customer) => {
                const selected = customer.id === selectedCustomerId;
                return (
                  <Pressable
                    key={customer.id}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => setSelectedCustomerId(customer.id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {customer.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredProducts.map((product) => {
          const qty = quantities[product.id] ?? 0;
          const outOfStock = product.stockQty === 0;
          const isLow = product.stockQty > 0 && product.stockQty <= product.lowStockLimit;

          return (
            <View
              key={product.id}
              style={[styles.productCard, qty > 0 && styles.productCardActive]}
            >
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <View style={styles.productMetaRow}>
                  <Text style={styles.productPrice}>
                    {formatCurrency(product.sellingPrice)}
                  </Text>
                  <Text
                    style={[
                      styles.stockText,
                      outOfStock && styles.dangerText,
                      isLow && styles.warningText,
                    ]}
                  >
                    {outOfStock
                      ? 'Out of stock'
                      : `Stock: ${product.stockQty}`}
                  </Text>
                </View>
              </View>

              <View style={styles.stepper}>
                <Pressable
                  style={[styles.stepBtn, qty === 0 && styles.stepBtnDisabled]}
                  onPress={() => updateQty(product.id, -1, product.stockQty)}
                  disabled={qty === 0}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </Pressable>

                <Text style={styles.qtyText}>{qty}</Text>

                <Pressable
                  style={[
                    styles.stepBtn,
                    styles.stepBtnAdd,
                    (outOfStock || qty >= product.stockQty) && styles.stepBtnDisabled,
                  ]}
                  onPress={() => updateQty(product.id, 1, product.stockQty)}
                  disabled={outOfStock || qty >= product.stockQty}
                >
                  <Text style={[styles.stepBtnText, styles.stepBtnAddText]}>+</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.billFooter}>
        <View style={styles.billDetails}>
          <View>
            <Text style={styles.billLabel}>
              Bill Total ({billSummary.itemCount} item{billSummary.itemCount === 1 ? '' : 's'})
            </Text>
            <Text style={styles.billTotal}>
              {formatCurrency(billSummary.total)}
            </Text>
          </View>
          <View style={styles.profitPill}>
            <Text style={styles.profitText}>
              Est. Profit: {formatCurrency(billSummary.profit)}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.saveBtn,
            billSummary.itemCount === 0 && styles.saveBtnDisabled,
            pressed && styles.pressed,
          ]}
          onPress={handleSaveSale}
        >
          <Text style={styles.saveBtnText}>Save Sale</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  clearBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerLight,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },
  topControls: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  searchInput: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  paymentTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
  },
  paymentTabActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  paymentTabCredit: {
    backgroundColor: Colors.dangerLight,
    borderColor: Colors.danger,
  },
  paymentTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  paymentTabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  paymentTabCreditText: {
    color: Colors.danger,
    fontWeight: '700',
  },
  customerPicker: {
    paddingTop: 2,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  customerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  manageLink: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  customerChips: {
    gap: Spacing.sm,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.white,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  productCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productCardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#F8FAFF',
  },
  productInfo: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  productMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: 4,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  stockText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  warningText: {
    color: Colors.warning,
    fontWeight: '600',
  },
  dangerText: {
    color: Colors.danger,
    fontWeight: '600',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnAdd: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  stepBtnAddText: {
    color: Colors.white,
  },
  qtyText: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  billFooter: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  billDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  billTotal: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  profitPill: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  profitText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  saveBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
