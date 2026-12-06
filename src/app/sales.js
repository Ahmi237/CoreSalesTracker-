import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Radius, Spacing } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  formatCurrency,
  INITIAL_CUSTOMERS,
  INITIAL_PRODUCTS,
} from '../data/mockData';

export default function SalesScreen() {
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({ p1: 2, p3: 1 });
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    INITIAL_CUSTOMERS[0].id
  );

  const query = search.trim().toLowerCase();
  const filteredProducts = query
    ? INITIAL_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      )
    : INITIAL_PRODUCTS;

  let itemCount = 0;
  let billTotal = 0;
  let estProfit = 0;

  for (let i = 0; i < INITIAL_PRODUCTS.length; i++) {
    const product = INITIAL_PRODUCTS[i];
    const qty = quantities[product.id] || 0;
    if (qty > 0) {
      itemCount += qty;
      billTotal += product.sellingPrice * qty;
      estProfit += (product.sellingPrice - product.purchaseCost) * qty;
    }
  }

  const updateQty = (productId, delta, maxStock) => {
    setQuantities((prev) => {
      const current = prev[productId] || 0;
      const next = Math.max(0, Math.min(maxStock, current + delta));
      const copy = { ...prev };
      if (next === 0) {
        delete copy[productId];
      } else {
        copy[productId] = next;
      }
      return copy;
    });
  };

  const handleSaveSale = () => {
    if (itemCount === 0) {
      Alert.alert('Empty Bill', 'Please select at least one product to record a sale.');
      return;
    }

    const foundCustomer = INITIAL_CUSTOMERS.find(
      (c) => c.id === selectedCustomerId
    );
    const customerName =
      paymentStatus === 'Credit'
        ? foundCustomer
          ? foundCustomer.name
          : 'Customer'
        : 'Walk-in Customer';

    Alert.alert(
      'Sale Preview Saved',
      `Customer: ${customerName}\nPayment: ${paymentStatus}\nItems: ${itemCount}\nTotal: ${formatCurrency(
        billTotal
      )}\n\n(Static screen preview — database saving will be added later.)`,
      [{ text: 'OK', onPress: () => setQuantities({}) }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Record a Sale"
        subtitle="Select products & quantities"
        rightElement={
          itemCount > 0 ? (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => setQuantities({})}
            >
              <Text style={styles.clearBtnText}>Clear</Text>
            </TouchableOpacity>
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
          <TouchableOpacity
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
          </TouchableOpacity>

          <TouchableOpacity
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
          </TouchableOpacity>
        </View>

        {paymentStatus === 'Credit' ? (
          <View style={styles.customerPicker}>
            <View style={styles.customerHeader}>
              <Text style={styles.customerLabel}>Select Customer:</Text>
              <TouchableOpacity onPress={() => router.push('/customers')}>
                <Text style={styles.manageLink}>Manage Customers →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.customerChips}
            >
              {INITIAL_CUSTOMERS.map((customer) => {
                const selected = customer.id === selectedCustomerId;
                return (
                  <TouchableOpacity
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
                  </TouchableOpacity>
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
          const qty = quantities[product.id] || 0;
          const outOfStock = product.stockQty === 0;
          const isLow =
            product.stockQty > 0 && product.stockQty <= product.lowStockLimit;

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
                    {outOfStock ? 'Out of stock' : `Stock: ${product.stockQty}`}
                  </Text>
                </View>
              </View>

              <View style={styles.stepper}>
                <TouchableOpacity
                  style={[styles.stepBtn, qty === 0 && styles.stepBtnDisabled]}
                  onPress={() => updateQty(product.id, -1, product.stockQty)}
                  disabled={qty === 0}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.qtyText}>{qty}</Text>

                <TouchableOpacity
                  style={[
                    styles.stepBtn,
                    styles.stepBtnAdd,
                    (outOfStock || qty >= product.stockQty) &&
                      styles.stepBtnDisabled,
                  ]}
                  onPress={() => updateQty(product.id, 1, product.stockQty)}
                  disabled={outOfStock || qty >= product.stockQty}
                >
                  <Text style={[styles.stepBtnText, styles.stepBtnAddText]}>
                    +
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.billFooter}>
        <View style={styles.billDetails}>
          <View>
            <Text style={styles.billLabel}>
              Bill Total ({itemCount} item{itemCount === 1 ? '' : 's'})
            </Text>
            <Text style={styles.billTotal}>{formatCurrency(billTotal)}</Text>
          </View>
          <View style={styles.profitPill}>
            <Text style={styles.profitText}>
              Est. Profit: {formatCurrency(estProfit)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, itemCount === 0 && styles.saveBtnDisabled]}
          activeOpacity={0.8}
          onPress={handleSaveSale}
        >
          <Text style={styles.saveBtnText}>Save Sale</Text>
        </TouchableOpacity>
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
  },
  paymentTabCreditText: {
    color: Colors.danger,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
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
    fontWeight: 'bold',
  },
});
