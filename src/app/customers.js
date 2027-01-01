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
  addCustomer,
  deleteCustomer,
  getCustomerHistory,
  getCustomers,
  recordCustomerPayment,
  updateCustomer,
} from '../database/db';
import { formatCurrency, formatDateTime } from '../utils/format';

export default function CustomersScreen() {
  const { refreshTrigger, triggerRefresh } = useApp();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  // Add/Edit Modal
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [initialBalance, setInitialBalance] = useState('0');

  // Payment Modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payCustomer, setPayCustomer] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNote, setPayNote] = useState('');

  // History Modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyCustomer, setHistoryCustomer] = useState(null);
  const [historyData, setHistoryData] = useState({ sales: [], payments: [] });

  const loadCustomers = useCallback(async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [loadCustomers, refreshTrigger])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setNotes('');
    setInitialBalance('0');
    setFormModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setName(c.name);
    setPhone(c.phone || '');
    setNotes(c.notes || '');
    setInitialBalance(String(c.balance ?? 0));
    setFormModalOpen(true);
  };

  const handleSaveCustomer = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Customer name is required.');
      return;
    }
    try {
      if (editingId) {
        await updateCustomer(editingId, { name, phone, notes });
      } else {
        await addCustomer({
          name,
          phone,
          notes,
          balance: Number(initialBalance) || 0,
        });
      }
      setFormModalOpen(false);
      triggerRefresh();
      await loadCustomers();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Could not save customer.');
    }
  };

  const handleDelete = (c) => {
    Alert.alert(
      'Delete Customer',
      `Delete "${c.name}"? Their past sales will remain as Walk-in.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomer(c.id);
              triggerRefresh();
              await loadCustomers();
            } catch (err) {
              Alert.alert('Error', err?.message || 'Delete failed.');
            }
          },
        },
      ]
    );
  };

  const openPayment = (c) => {
    setPayCustomer(c);
    setPayAmount('');
    setPayNote('');
    setPayModalOpen(true);
  };

  const handleRecordPayment = async () => {
    try {
      await recordCustomerPayment(payCustomer.id, payAmount, payNote);
      setPayModalOpen(false);
      triggerRefresh();
      await loadCustomers();
      Alert.alert('Payment Recorded', 'Customer balance has been updated.');
    } catch (err) {
      Alert.alert('Invalid Payment', err?.message || 'Could not record payment.');
    }
  };

  const openHistory = async (c) => {
    setHistoryCustomer(c);
    try {
      const data = await getCustomerHistory(c.id);
      setHistoryData(data);
    } catch {
      setHistoryData({ sales: [], payments: [] });
    }
    setHistoryModalOpen(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Customers"
        subtitle={`${customers.length} registered clients`}
        rightElement={
          <Pressable style={styles.addBtn} onPress={openAdd}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </Pressable>
        }
      />

      <TextInput
        style={styles.searchInput}
        placeholder="Search by name or phone..."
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
            <Text style={styles.emptyTitle}>No customers yet</Text>
            <Text style={styles.emptySub}>
              Add customers to track credit sales and payments.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.phone}>{item.phone || 'No phone'}</Text>
                {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
              </View>
              <View style={styles.balanceBox}>
                <Text style={styles.balanceLabel}>Balance Due</Text>
                <Text
                  style={[
                    styles.balanceValue,
                    item.balance > 0 ? styles.textWarning : styles.textSuccess,
                  ]}
                >
                  {formatCurrency(item.balance)}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              {item.balance > 0 && (
                <Pressable
                  style={styles.payBtn}
                  onPress={() => openPayment(item)}
                >
                  <Text style={styles.payBtnText}>Record Payment</Text>
                </Pressable>
              )}
              <Pressable
                style={styles.histBtn}
                onPress={() => openHistory(item)}
              >
                <Text style={styles.histBtnText}>History</Text>
              </Pressable>
              <Pressable style={styles.editBtn} onPress={() => openEdit(item)}>
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
              <Pressable style={styles.delBtn} onPress={() => handleDelete(item)}>
                <Text style={styles.delBtnText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      {/* Add / Edit Customer Modal */}
      <Modal
        visible={formModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setFormModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Customer' : 'Add Customer'}
            </Text>
            <Text style={styles.label}>Customer Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ali Raza"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 0300-1234567"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={styles.input}
              placeholder="Optional notes"
              value={notes}
              onChangeText={setNotes}
            />
            {!editingId && (
              <>
                <Text style={styles.label}>Opening Balance (PKR)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="0"
                  value={initialBalance}
                  onChangeText={setInitialBalance}
                />
              </>
            )}
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setFormModalOpen(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSaveCustomer}>
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        visible={payModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPayModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Payment from {payCustomer?.name}
            </Text>
            <Text style={styles.subInfo}>
              Current Balance: {formatCurrency(payCustomer?.balance || 0)}
            </Text>
            <Text style={styles.label}>Payment Amount (PKR) *</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter amount"
              value={payAmount}
              onChangeText={setPayAmount}
            />
            <Text style={styles.label}>Note</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Cash received"
              value={payNote}
              onChangeText={setPayNote}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setPayModalOpen(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleRecordPayment}>
                <Text style={styles.saveBtnText}>Save Payment</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Customer History Modal */}
      <Modal
        visible={historyModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setHistoryModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>
              {historyCustomer?.name} — Activity
            </Text>
            <ScrollView>
              <Text style={styles.histSection}>Sales ({historyData.sales.length})</Text>
              {historyData.sales.length === 0 ? (
                <Text style={styles.histEmpty}>No sales recorded.</Text>
              ) : (
                historyData.sales.map((s) => (
                  <View key={s.id} style={styles.histRow}>
                    <Text style={styles.histMain}>
                      Sale #{s.id} ({s.payment_type})
                    </Text>
                    <Text style={styles.histAmount}>
                      {formatCurrency(s.total_amount)}
                    </Text>
                  </View>
                ))
              )}

              <Text style={[styles.histSection, { marginTop: Spacing.md }]}>
                Payments ({historyData.payments.length})
              </Text>
              {historyData.payments.length === 0 ? (
                <Text style={styles.histEmpty}>No payments recorded.</Text>
              ) : (
                historyData.payments.map((p) => (
                  <View key={p.id} style={styles.histRow}>
                    <View>
                      <Text style={styles.histMain}>
                        {p.note || 'Payment'}
                      </Text>
                      <Text style={styles.histDate}>
                        {formatDateTime(p.created_at)}
                      </Text>
                    </View>
                    <Text style={[styles.histAmount, styles.textSuccess]}>
                      -{formatCurrency(p.amount)}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
            <Pressable
              style={[styles.cancelBtn, { marginTop: Spacing.md, flex: 0 }]}
              onPress={() => setHistoryModalOpen(false)}
            >
              <Text style={styles.cancelBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  addBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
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
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  cardInfo: { flex: 1, paddingRight: Spacing.sm },
  name: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  phone: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  notes: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  balanceBox: { alignItems: 'flex-end' },
  balanceLabel: { fontSize: 10, color: Colors.textMuted, fontWeight: '600' },
  balanceValue: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  textWarning: { color: Colors.warning },
  textSuccess: { color: Colors.success },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.sm,
  },
  payBtn: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  payBtnText: { color: Colors.success, fontWeight: '700', fontSize: 12 },
  histBtn: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  histBtnText: { color: Colors.textSecondary, fontWeight: '700', fontSize: 12 },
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
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  subInfo: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.sm },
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
  modalActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xl },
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
  saveBtnText: { fontWeight: '700', color: Colors.white },
  histSection: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
  histEmpty: { fontSize: 12, color: Colors.textMuted, marginBottom: 8 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  histMain: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  histDate: { fontSize: 11, color: Colors.textMuted },
  histAmount: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
});
