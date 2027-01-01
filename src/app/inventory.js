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
import {
  addProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../database/db';
import { formatCurrency } from '../utils/format';

const EMPTY_FORM = {
  name: '',
  category: 'General',
  purchaseCost: '',
  sellingPrice: '',
  stockQty: '',
  lowStockLimit: '5',
};

export default function InventoryScreen() {
  const { refreshTrigger, triggerRefresh } = useApp();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'low'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts, refreshTrigger])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'low' && p.stock_qty > p.low_stock_limit) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, filter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category || 'General',
      purchaseCost: String(product.purchase_cost ?? 0),
      sellingPrice: String(product.selling_price ?? 0),
      stockQty: String(product.stock_qty ?? 0),
      lowStockLimit: String(product.low_stock_limit ?? 5),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation Error', 'Product name cannot be empty.');
      return;
    }
    const sellingPrice = Number(form.sellingPrice);
    const purchaseCost = Number(form.purchaseCost) || 0;
    const stockQty = Number(form.stockQty);
    const lowStockLimit = Number(form.lowStockLimit) || 5;

    if (isNaN(sellingPrice) || sellingPrice <= 0) {
      Alert.alert('Validation Error', 'Selling price must be a positive number.');
      return;
    }
    if (purchaseCost < 0) {
      Alert.alert('Validation Error', 'Purchase cost cannot be negative.');
      return;
    }
    if (isNaN(stockQty) || stockQty < 0 || !Number.isInteger(stockQty)) {
      Alert.alert('Validation Error', 'Stock quantity must be a whole number (0 or more).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        purchaseCost,
        sellingPrice,
        stockQty,
        lowStockLimit,
      };
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setModalOpen(false);
      triggerRefresh();
      await loadProducts();
    } catch (err) {
      Alert.alert('Save Failed', err?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id);
              triggerRefresh();
              await loadProducts();
            } catch (err) {
              Alert.alert('Cannot Delete', err?.message || 'Delete failed.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Inventory"
        subtitle={`${products.length} products in catalog`}
        rightElement={
          <Pressable style={styles.addHeaderBtn} onPress={openAddModal}>
            <Text style={styles.addHeaderBtnText}>+ Add</Text>
          </Pressable>
        }
      />

      <View style={styles.controls}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search inventory..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.filterRow}>
          <Pressable
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterText,
                filter === 'all' && styles.filterTextActive,
              ]}
            >
              All ({products.length})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.filterChip, filter === 'low' && styles.filterChipActive]}
            onPress={() => setFilter('low')}
          >
            <Text
              style={[
                styles.filterText,
                filter === 'low' && styles.filterTextActive,
              ]}
            >
              Low Stock ({products.filter((p) => p.stock_qty <= p.low_stock_limit).length})
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.emptySub}>Tap "+ Add" to add your first product.</Text>
            <Pressable style={styles.emptyBtn} onPress={openAddModal}>
              <Text style={styles.emptyBtnText}>+ Add Product</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const isLow = item.stock_qty <= item.low_stock_limit;
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardCategory}>{item.category || 'General'}</Text>
                </View>
                <View
                  style={[
                    styles.stockBadge,
                    isLow ? styles.stockBadgeLow : styles.stockBadgeOk,
                  ]}
                >
                  <Text
                    style={[
                      styles.stockBadgeText,
                      isLow ? styles.textDanger : styles.textSuccess,
                    ]}
                  >
                    {item.stock_qty} in stock
                  </Text>
                </View>
              </View>

              <View style={styles.cardBottom}>
                <View>
                  <Text style={styles.priceText}>
                    Sell: {formatCurrency(item.selling_price)}
                  </Text>
                  <Text style={styles.costText}>
                    Cost: {formatCurrency(item.purchase_cost)} • Limit: {item.low_stock_limit}
                  </Text>
                </View>
                <View style={styles.cardActions}>
                  <Pressable
                    style={styles.editBtn}
                    onPress={() => openEditModal(item)}
                  >
                    <Text style={styles.editBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    style={styles.delBtn}
                    onPress={() => handleDelete(item)}
                  >
                    <Text style={styles.delBtnText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Add / Edit Product Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Product' : 'Add New Product'}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Product Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. A4 Copy Paper"
                value={form.name}
                onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
              />

              <Text style={styles.label}>Category</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Stationery"
                value={form.category}
                onChangeText={(t) => setForm((f) => ({ ...f, category: t }))}
              />

              <View style={styles.row2}>
                <View style={styles.half}>
                  <Text style={styles.label}>Purchase Cost</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="0"
                    value={form.purchaseCost}
                    onChangeText={(t) => setForm((f) => ({ ...f, purchaseCost: t }))}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Selling Price *</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="0"
                    value={form.sellingPrice}
                    onChangeText={(t) => setForm((f) => ({ ...f, sellingPrice: t }))}
                  />
                </View>
              </View>

              <View style={styles.row2}>
                <View style={styles.half}>
                  <Text style={styles.label}>Stock Quantity *</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="0"
                    value={form.stockQty}
                    onChangeText={(t) => setForm((f) => ({ ...f, stockQty: t }))}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Low-Stock Limit</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="5"
                    value={form.lowStockLimit}
                    onChangeText={(t) => setForm((f) => ({ ...f, lowStockLimit: t }))}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, saving && styles.disabledBtn]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>
                  {saving ? 'Saving...' : 'Save Product'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  addHeaderBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  addHeaderBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  controls: { padding: Spacing.lg, paddingBottom: Spacing.sm },
  searchInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  filterRow: { flexDirection: 'row', gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterTextActive: { color: Colors.white },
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
  emptySub: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  emptyBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
  },
  emptyBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  cardInfo: { flex: 1, paddingRight: Spacing.sm },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  cardCategory: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  stockBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  stockBadgeOk: { backgroundColor: Colors.successLight },
  stockBadgeLow: { backgroundColor: Colors.dangerLight },
  stockBadgeText: { fontSize: 11, fontWeight: '700' },
  textSuccess: { color: Colors.success },
  textDanger: { color: Colors.danger },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.sm,
  },
  priceText: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  costText: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: Spacing.sm },
  editBtn: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  editBtnText: { color: Colors.primary, fontWeight: '700', fontSize: 12 },
  delBtn: {
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  delBtnText: { color: Colors.danger, fontWeight: '700', fontSize: 12 },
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 4,
    marginTop: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  row2: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  half: { flex: 1 },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.surfaceMuted,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  cancelBtnText: { fontWeight: '700', color: Colors.textSecondary },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.6 },
  saveBtnText: { fontWeight: '700', color: Colors.white },
});
