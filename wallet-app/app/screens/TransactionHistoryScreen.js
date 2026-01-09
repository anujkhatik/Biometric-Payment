import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { getWalletHistory } from '../services/api';
import { useAuth } from '../state/AuthContext';

export default function TransactionHistoryScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    if (!user?.userId) return;
    try {
      const result = await getWalletHistory(user.userId);
      setTransactions(result.transactions || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  };

  const renderTransaction = ({ item }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <Text style={styles.transactionType}>{item.type}</Text>
        <Text style={styles.transactionMode}>{item.payment_mode}</Text>
        <Text style={styles.transactionDate}>
          {new Date(item.timestamp).toLocaleString()}
        </Text>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[
          styles.transactionAmount,
          item.type === 'DEBIT' ? styles.debit : styles.credit
        ]}>
          {item.type === 'DEBIT' ? '-' : '+'}₹{item.amount}
        </Text>
        <Text style={[
          styles.status,
          item.status === 'SUCCESS' ? styles.success : styles.failed
        ]}>
          {item.status}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.transaction_id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  transactionItem: {
    backgroundColor: '#fff',
    padding: 20,
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  transactionLeft: { flex: 1 },
  transactionType: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  transactionMode: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  transactionDate: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  transactionRight: { alignItems: 'flex-end' },
  transactionAmount: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  debit: { color: '#ef4444' },
  credit: { color: '#10b981' },
  status: { fontSize: 12, fontWeight: '500' },
  success: { color: '#10b981' },
  failed: { color: '#ef4444' },
  empty: { padding: 50, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6b7280' },
});
