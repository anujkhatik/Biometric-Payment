import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { validateBankAccount } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LinkBankScreen({ navigation }) {
  const [formData, setFormData] = useState({
    accountNumber: '50100012345678',
    ifsc: 'HDFC0001234',
    accountHolder: 'Anuj Khatik',
  });
  const [loading, setLoading] = useState(false);

  const handleValidate = async () => {
    if (!formData.accountNumber || !formData.ifsc || !formData.accountHolder) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const result = await validateBankAccount(
        formData.accountNumber,
        formData.ifsc,
        formData.accountHolder
      );

      if (result.valid) {
        await AsyncStorage.setItem('linked_account', formData.accountNumber);
        await AsyncStorage.setItem('bank_name', result.bank_name);
        
        Alert.alert('Success', `Account linked successfully!\nBank: ${result.bank_name}`, [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Validation Failed', result.message || 'Invalid account details');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to validate account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Link Bank Account</Text>
      <Text style={styles.subtitle}>Link your bank account to enable payments</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Account Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter account number"
          value={formData.accountNumber}
          onChangeText={(text) => setFormData({ ...formData, accountNumber: text })}
          keyboardType="numeric"
        />

        <Text style={styles.label}>IFSC Code *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter IFSC code"
          value={formData.ifsc}
          onChangeText={(text) => setFormData({ ...formData, ifsc: text.toUpperCase() })}
          autoCapitalize="characters"
        />

        <Text style={styles.label}>Account Holder Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter account holder name"
          value={formData.accountHolder}
          onChangeText={(text) => setFormData({ ...formData, accountHolder: text })}
          autoCapitalize="words"
        />

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 Default test account is pre-filled. You can change it to test with different accounts.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleValidate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Link Account</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 30,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginTop: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1f2937',
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#1e40af',
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#6366f1',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
