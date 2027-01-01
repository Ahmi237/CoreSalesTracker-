import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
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
import { createSaleTransaction, getCustomers, getProducts } from '../database/db';
import { formatCurrency } from '../utils/format';

export default function SalesScreen() {
  const { refreshTrigger, triggerRefresh } = useApp();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({}); // { [productId]: { product, quantity } }
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentType, setPaymentType] = useState('cash'); // 'cash' | 'credit'
  const [paidAmountText, setPaidAmountText] = useState('');
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [prods, custs] = await Promise.all([getProducts(), getCustomers()]);
      setProducts(prods);
      setCustomers(custs);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData, refreshTrigger])
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const billTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.product.selling_price) * item.quantity,
        0
      ),
    [cartItems]
  );

  const addToCart = (product) => {
    if (product.stock_qty <= 0) {
      Alert.alert('Out of Stock', `"${product.name}" has 0 units available.`);
      return;
    }
    setCart((prev) => {
      const existing = prev[product.id];
      const nextQty = existing ? existing.quantity + 1 : 1;
      if (nextQty > product.stock_qty) {
        Alert.alert(
          'Stock Limit Reached',
          `Only ${product.stock_qty} unit(s) of "${product.name}" available.`
        );
        return prev;
      }
      return { ...prev, [product.id]: { product, quantity: nextQty } };
    });
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      if (nextQty > existing.product.stock_qty) {
        Alert.alert(
          'Stock Limit Reached',
          `Only ${existing.product.stock_qty} unit(s) available.`
        );
        return prev;
      }
      return { ...prev, [productId]: { ...existing, quantity: nextQty } };
    });
  };

  const clearCart = () => {
    setCart({});
    setSelectedCustomer(null);
    setPaymentType('cash');
    setPaidAmountText('');
  };

  const handleCompleteSale = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Bill', 'Please select at least one product.');
      return;
    }
    if (paymentType === 'credit' && !selectedCustomer) {
      Alert.alert('Customer Required', 'Please select a customer for a credit sale.');
      return;
    }

    const paid =
      paymentType === 'cash' ? billTotal : Number(paidAmountText) || 0;
    if (paymentType === 'credit' && paid < 0) {
      Alert.alert('Invalid Amount', 'Paid amount cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      const saleId = await createSaleTransaction({
        customerId: selectedCustomer ? selectedCustomer.id : null,
        paymentType,
        paidAmount: paid,
        items: cartItems.map((ci) => ({
          productId: ci.product.id,
          name: ci.product.name,
          quantity: ci.quantity,
        })),
      });
      clearCart();
      triggerRefresh();
      await loadData();
      Alert.alert(
        'Sale Recorded',
        `Sale #${saleId} saved for ${formatCurrency(billTotal)}. Inventory updated.`
      );
    } catch (err) {
      Alert.alert('Sale Failed', err?.message || 'Could not complete sale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="New Sale"
        subtitle="Select products & record bill"
        rightElement={
          cartItems.length > 0 ? (
            <Pressable onPress={clearCart}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          ) : null
        }
      />

      <View style={styles.container}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products by name or category..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />

        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => String(item.id)}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No products found.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const inCart = cart[item.id]?.quantity || 0;
            const outOfStock = item.stock_qty <= 0;
            return (
              <View style={[styles.productCard, outOfStock && styles.productDisabled]}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productMeta}>
                    {formatCurrency(item.selling_price)} • Stock: {item.stock_qty}
                  </Text>
                </View>

                {inCart > 0 ? (
                  <View style={styles.qtyControls}>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => updateCartQty(item.id, -1)}
                    >
                      <Text style={styles.qtyBtnText}>-</Text>
                    </Pressable>
                    <Text style={styles.qtyText}>{inCart}</Text>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => updateCartQty(item.id, 1)}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    style={[styles.addBtn, outOfStock && styles.addBtnDisabled]}
                    onPress={() => addToCart(item)}
                    disabled={outOfStock}
                  >
                    <Text style={styles.addBtnText}>
                      {outOfStock ? 'Out' : '+ Add'}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          }}
        />

        {/* Bill Summary Footer */}
        <View style={styles.billPanel}>
          <View style={styles.billOptionsRow}>
            <Pressable
              style={styles.customerSelector}
              onPress={() => setCustomerModalOpen(true)}
            >
              <Text style={styles.customerSelectorLabel}>Customer:</Text>
              <Text style={styles.customerSelectorValue} numberOfLines={1}>
                {selectedCustomer ? selectedCustomer.name : 'Walk-in'}
              </Text>
            </Pressable>

            <View style={styles.payToggle}>
              <Pressable
                style={[
                  styles.payTab,
                  paymentType === 'cash' && styles.payTabActive,
                ]}
                onPress={() => setPaymentType('cash')}
              >
                <Text
                  style={[
                    styles.payTabText,
                    paymentType === 'cash' && styles.payTabTextActive,
                  ]}
                >
                  Cash
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.payTab,
                  paymentType === 'credit' && styles.payTabActive,
                ]}
                onPress={() => setPaymentType('credit')}
              >
                <Text
                  style={[
                    styles.payTabText,
                    paymentType === 'credit' && styles.payTabTextActive,
                  ]}
                >
                  Credit
                </Text>
              </Pressable>
            </View>
          </View>

          {paymentType === 'credit' && (
            <View style={styles.paidRow}>
              <Text style={styles.paidLabel}>Paid Now (optional):</Text>
              <TextInput
                style={styles.paidInput}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={Colors.textLight}
                value={paidAmountText}
                onChangeText={setPaidAmountText}
              />
            </View>
          )}

          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>
                Bill Total ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)
              </Text>
              <Text style={styles.totalValue}>{formatCurrency(billTotal)}</Text>
            </View>
            <Pressable
              style={[
                styles.saveBtn,
                (cartItems.length === 0 || submitting) && styles.saveBtnDisabled,
              ]}
              onPress={handleCompleteSale}
              disabled={cartItems.length === 0 || submitting}
            >
              <Text style={styles.saveBtnText}>
                {submitting ? 'Saving...' : 'Complete Sale'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Customer Picker Modal */}
      <Modal
        visible={customerModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCustomerModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select Customer</Text>
            <ScrollView style={styles.modalList}>
              <Pressable
                style={styles.modalItem}
                onPress={() => {
                  setSelectedCustomer(null);
                  setCustomerModalOpen(false);
                }}
              >
                <Text style={styles.modalItemName}>Walk-in Customer</Text>
                <Text style={styles.modalItemSub}>No credit account</Text>
              </Pressable>
              {customers.map((c) => (
                <Pressable
                  key={c.id}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedCustomer(c);
                    setCustomerModalOpen(false);
                  }}
                >
                  <Text style={styles.modalItemName}>{c.name}</Text>
                  <Text style={styles.modalItemSub}>
                    {c.phone || 'No phone'} • Balance: {formatCurrency(c.balance)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable
              style={styles.modalCloseBtn}
              onPress={() => setCustomerModalOpen(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  clearText: { color: Colors.danger, fontWeight: '700', fontSize: 13 },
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
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  emptyBox: { padding: Spacing.xxl, alignItems: 'center' },
  emptyText: { color: Colors.textMuted, fontSize: 14 },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  productDisabled: { opacity: 0.6 },
  productInfo: { flex: 1, paddingRight: Spacing.sm },
  productName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  productMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  addBtn: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  addBtnDisabled: { backgroundColor: Colors.surfaceMuted, borderColor: Colors.border },
  addBtnText: { color: Colors.primary, fontWeight: '700', fontSize: 13 },
  qtyControls: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  qtyText: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  billPanel: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  billOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  customerSelector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    marginRight: Spacing.sm,
  },
  customerSelectorLabel: { fontSize: 12, color: Colors.textMuted, marginRight: 4 },
  customerSelectorValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  payToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.sm,
    padding: 2,
  },
  payTab: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.xs },
  payTabActive: { backgroundColor: Colors.primary },
  payTabText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  payTabTextActive: { color: Colors.white },
  paidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  paidLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  paidInput: {
    width: 120,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  totalLabel: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  totalValue: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  saveBtn: {
    backgroundColor: Colors.successBright,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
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
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  modalList: { marginBottom: Spacing.md },
  modalItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalItemName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  modalItemSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  modalCloseBtn: {
    backgroundColor: Colors.surfaceMuted,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  modalCloseText: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
});
