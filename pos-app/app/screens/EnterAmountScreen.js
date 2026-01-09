import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
} from 'react-native';

export default function EnterAmountScreen({ navigation, route }) {
  const [amount, setAmount] = useState('');

  const handleAmountChange = (text) => {
    // Allow only numbers and decimal
    const numericText = text.replace(/[^0-9.]/g, '');
    setAmount(numericText);
  };

  const handleContinue = () => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      return;
    }
    Keyboard.dismiss();
    navigation.navigate('PaymentMode', { amount: numAmount });
  };

  const addQuickAmount = (value) => {
    setAmount(value.toString());
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>Enter Payment Amount</Text>
        
        <View style={styles.amountContainer}>
          <Text style={styles.currency}>₹</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="decimal-pad"
            autoFocus
            maxLength={10}
          />
        </View>

        <View style={styles.quickAmounts}>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => addQuickAmount(100)}
          >
            <Text style={styles.quickButtonText}>₹100</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => addQuickAmount(500)}
          >
            <Text style={styles.quickButtonText}>₹500</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => addQuickAmount(1000)}
          >
            <Text style={styles.quickButtonText}>₹1,000</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => addQuickAmount(2000)}
          >
            <Text style={styles.quickButtonText}>₹2,000</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, !amount && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!amount}
        >
          <Text style={styles.buttonText}>Continue</Text>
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
    padding: 30,
    justifyContent: 'center',
  },
  label: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 40,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 50,
  },
  currency: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1f2937',
    marginRight: 10,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1f2937',
    minWidth: 200,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  quickButton: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10b981',
  },
  button: {
    backgroundColor: '#10b981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
