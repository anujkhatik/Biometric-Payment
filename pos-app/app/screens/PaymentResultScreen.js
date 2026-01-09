import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

export default function PaymentResultScreen({ navigation, route }) {
  const { success, amount, paymentMode, message, transactionId } = route.params;

  const handleDone = () => {
    navigation.navigate('Home');
  };

  const handleNewPayment = () => {
    navigation.navigate('EnterAmount');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          {success ? (
            <Text style={styles.successIcon}>✓</Text>
          ) : (
            <Text style={styles.failureIcon}>✗</Text>
          )}
        </View>

        <Text style={styles.statusText}>
          {success ? 'Payment Successful' : 'Payment Failed'}
        </Text>

        <Text style={styles.amountText}>₹{amount.toLocaleString('en-IN')}</Text>

        <Text style={styles.messageText}>{message}</Text>

        {transactionId && (
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionLabel}>Transaction ID</Text>
            <Text style={styles.transactionId}>{transactionId}</Text>
          </View>
        )}

        <View style={styles.modeInfo}>
          <Text style={styles.modeLabel}>Payment Mode</Text>
          <Text style={styles.modeText}>
            {paymentMode === 'face_scan' && '👤 Face Scan'}
            {paymentMode === 'upi' && '📱 UPI'}
            {paymentMode === 'card' && '💳 Card'}
            {paymentMode === 'netbanking' && '🏦 Net Banking'}
            {paymentMode === 'palm_vein' && '✋ Palm Vein'}
          </Text>
        </View>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleNewPayment}
        >
          <Text style={styles.primaryButtonText}>New Payment</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleDone}
        >
          <Text style={styles.secondaryButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  successIcon: {
    fontSize: 60,
    color: '#10b981',
  },
  failureIcon: {
    fontSize: 60,
    color: '#ef4444',
  },
  statusText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  amountText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 30,
  },
  messageText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 30,
  },
  transactionInfo: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
    alignItems: 'center',
  },
  transactionLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 5,
  },
  transactionId: {
    fontSize: 12,
    color: '#1f2937',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  modeInfo: {
    backgroundColor: '#eff6ff',
    padding: 15,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  modeLabel: {
    fontSize: 14,
    color: '#3b82f6',
    marginBottom: 5,
  },
  modeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
  },
  buttons: {
    padding: 30,
    paddingBottom: 50,
  },
  primaryButton: {
    backgroundColor: '#10b981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    padding: 18,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '500',
  },
});
