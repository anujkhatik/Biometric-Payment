import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { getPOSHistory } from '../services/api';
import { useAuth } from '../state/AuthContext';

export default function HistoryScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    if (!user?.merchantId) return;
    try {
      const result = await getPOSHistory(user.merchantId);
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
        <Text style={styles.transactionAmount}>₹{item.amount}</Text>
        <Text style={styles.transactionMode}>{item.payment_mode}</Text>
        <Text style={styles.transactionDate}>
          {new Date(item.timestamp).toLocaleString()}
        </Text>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[
          styles.status,
          item.status === 'SUCCESS' ? styles.success : styles.failed
        ]}>
          {item.status}
        </Text>
        {item.transaction_id && (
          <Text style={styles.transactionId} numberOfLines={1}>
            {item.transaction_id.substring(0, 12)}...
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.transaction_id || Math.random().toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <TouchableOpacity
              style={styles.newPaymentButton}
              onPress={() => navigation.navigate('EnterAmount')}
            >
              <Text style={styles.newPaymentText}>Start New Payment</Text>
            </TouchableOpacity>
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
  transactionAmount: { fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginBottom: 4 },
  transactionMode: { fontSize: 14, color: '#6b7280', marginBottom: 4, textTransform: 'capitalize' },
  transactionDate: { fontSize: 12, color: '#9ca3af' },
  transactionRight: { alignItems: 'flex-end' },
  status: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  success: { color: '#10b981' },
  failed: { color: '#ef4444' },
  transactionId: { fontSize: 10, color: '#9ca3af', fontFamily: 'monospace' },
  empty: { padding: 50, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6b7280', marginBottom: 20 },
  newPaymentButton: {
    backgroundColor: '#10b981',
    padding: 15,
    borderRadius: 12,
    paddingHorizontal: 30,
  },
  newPaymentText: {
    color: '#fff',
    fontWeight: '600',
  },
});
