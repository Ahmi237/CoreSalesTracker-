import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  Customer,
  formatCurrency,
  INITIAL_CUSTOMERS,
} from '@/data/mockData';

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState('');

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');

  const [entryModalVisible, setEntryModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [entryType, setEntryType] = useState<'payment' | 'credit'>('payment');
  const [entryAmount, setEntryAmount] = useState('');

  const totalOutstanding = useMemo(
    () => customers.reduce((sum, c) => sum + c.balance, 0),
    [customers]
  );

  const dueCustomersCount = useMemo(
    () => customers.filter((c) => c.balance > 0).length,
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query)
    );
  }, [customers, search]);

  const handleAddCustomer = () => {
    if (!newName.trim()) {
      Alert.alert('Missing Name', 'Please enter the customer name.');
      return;
    }

    const newCustomer: Customer = {
      id: `c-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim() || 'No phone',
      balance: Math.max(0, Number(openingBalance) || 0),
      lastActivity: 'Just now',
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    setNewName('');
    setNewPhone('');
    setOpeningBalance('');
    setAddModalVisible(false);
  };

  const openEntryModal = (customer: Customer, type: 'payment' | 'credit') => {
    setSelectedCustomer(customer);
    setEntryType(type);
    setEntryAmount('');
    setEntryModalVisible(true);
  };

  const handleSaveEntry = () => {
    if (!selectedCustomer) return;
    const amount = Number(entryAmount) || 0;
    if (amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter an amount greater than 0.');
      return;
    }

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== selectedCustomer.id) return c;
        const nextBalance =
          entryType === 'payment'
            ? Math.max(0, c.balance - amount)
            : c.balance + amount;
        return {
          ...c,
          balance: nextBalance,
          lastActivity: 'Just now',
        };
      })
    );
    setEntryModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Customers"
        subtitle="Credit balances & payments"
        rightElement={
          <Pressable
            style={styles.addBtn}
            onPress={() => setAddModalVisible(true)}
          >
            <Text style={styles.addBtnText}>+ Add</Text>
          </Pressable>
        }
      />

      <View style={styles.bannerCard}>
        <View>
          <Text style={styles.bannerLabel}>Total Receivable Balance</Text>
          <Text style={styles.bannerAmount}>
            {formatCurrency(totalOutstanding)}
          </Text>
        </View>
        <View style={styles.bannerPill}>
          <Text style={styles.bannerPillText}>
            {dueCustomersCount} with balance
          </Text>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search customer by name or phone..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredCustomers.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No customers yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap + Add to save a customer and track credit balances.
            </Text>
          </View>
        ) : (
          filteredCustomers.map((customer) => {
            const hasDue = customer.balance > 0;
            return (
              <View key={customer.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.customerName}>{customer.name}</Text>
                    <Text style={styles.customerPhone}>
                      {customer.phone} • {customer.lastActivity}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.balanceBadge,
                      hasDue ? styles.dueBadge : styles.settledBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.balanceText,
                        hasDue ? styles.dueText : styles.settledText,
                      ]}
                    >
                      {hasDue
                        ? `${formatCurrency(customer.balance)} Due`
                        : 'Settled'}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardActions}>
                  <Pressable
                    style={[
                      styles.actionBtn,
                      styles.paymentBtn,
                      !hasDue && styles.btnDisabled,
                    ]}
                    disabled={!hasDue}
                    onPress={() => openEntryModal(customer, 'payment')}
                  >
                    <Text style={styles.paymentBtnText}>Record Payment</Text>
                  </Pressable>

                  <Pressable
                    style={[styles.actionBtn, styles.creditBtn]}
                    onPress={() => openEntryModal(customer, 'credit')}
                  >
                    <Text style={styles.creditBtnText}>+ Add Credit</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={addModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add New Customer</Text>

            <Text style={styles.inputLabel}>Customer Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Bilal Ahmed"
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 0301-1234567"
              keyboardType="phone-pad"
              value={newPhone}
              onChangeText={setNewPhone}
            />

            <Text style={styles.inputLabel}>Opening Credit Balance (Rs.)</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              keyboardType="numeric"
              value={openingBalance}
              onChangeText={setOpeningBalance}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setAddModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleAddCustomer}>
                <Text style={styles.saveBtnText}>Save Customer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={entryModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEntryModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {entryType === 'payment' ? 'Record Payment' : 'Add Credit Entry'}
            </Text>
            {selectedCustomer ? (
              <Text style={styles.modalSub}>
                {selectedCustomer.name} • Current Balance:{' '}
                {formatCurrency(selectedCustomer.balance)}
              </Text>
            ) : null}

            <Text style={styles.inputLabel}>Amount (Rs.)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              keyboardType="numeric"
              value={entryAmount}
              onChangeText={setEntryAmount}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setEntryModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSaveEntry}>
                <Text style={styles.saveBtnText}>
                  {entryType === 'payment' ? 'Save Payment' : 'Save Credit'}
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
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  bannerCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerLabel: {
    fontSize: 12,
    color: '#DBEAFE',
    fontWeight: '600',
  },
  bannerAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
    marginTop: 4,
  },
  bannerPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  bannerPillText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  searchWrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  cardInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  customerPhone: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 3,
  },
  balanceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  dueBadge: {
    backgroundColor: Colors.dangerLight,
  },
  settledBadge: {
    backgroundColor: Colors.successLight,
  },
  balanceText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dueText: {
    color: Colors.danger,
  },
  settledText: {
    color: Colors.success,
  },
  cardActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  paymentBtn: {
    backgroundColor: Colors.successLight,
  },
  paymentBtnText: {
    color: Colors.success,
    fontSize: 13,
    fontWeight: '700',
  },
  creditBtn: {
    backgroundColor: Colors.primaryLight,
  },
  creditBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.45,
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
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 4,
    marginTop: Spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceMuted,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  saveBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
