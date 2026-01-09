import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { getPaymentModes } from '../services/api';

export default function PaymentModeScreen({ navigation, route }) {
  const { amount } = route.params;
  const [modes, setModes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPaymentModes();
  }, []);

  const loadPaymentModes = async () => {
    try {
      const result = await getPaymentModes();
      setModes(result.modes || []);
    } catch (error) {
      console.error('Error loading payment modes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeSelect = (mode) => {
    if (!mode.enabled) {
      return; // Disabled mode
    }

    if (mode.id === 'face_scan') {
      navigation.navigate('LivenessChallenge', { amount, paymentMode: mode.id });
    } else if (mode.id === 'upi') {
      // Navigate to UPI payment screen (not implemented in prototype)
      navigation.navigate('PaymentResult', {
        amount,
        paymentMode: mode.id,
        success: false,
        message: 'UPI payment flow not fully implemented in prototype',
      });
    } else if (mode.id === 'card') {
      // Simulate card payment
      navigation.navigate('PaymentResult', {
        amount,
        paymentMode: mode.id,
        success: Math.random() > 0.15, // 85% success rate
        message: Math.random() > 0.15 ? 'Card payment successful' : 'Card payment declined',
      });
    } else if (mode.id === 'netbanking') {
      // Simulate netbanking payment
      navigation.navigate('PaymentResult', {
        amount,
        paymentMode: mode.id,
        success: Math.random() > 0.2, // 80% success rate
        message: Math.random() > 0.2 ? 'Net banking payment successful' : 'Payment failed - Invalid OTP',
      });
    } else if (mode.id === 'palm_vein') {
      navigation.navigate('PaymentResult', {
        amount,
        paymentMode: mode.id,
        success: false,
        message: 'Palm vein payment not yet implemented',
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.amountLabel}>Payment Amount</Text>
        <Text style={styles.amount}>₹{amount.toLocaleString('en-IN')}</Text>
        <Text style={styles.subtitle}>Select Payment Mode</Text>
      </View>

      <View style={styles.modesContainer}>
        {modes.map((mode) => (
          <TouchableOpacity
            key={mode.id}
            style={[
              styles.modeCard,
              !mode.enabled && styles.modeCardDisabled
            ]}
            onPress={() => handleModeSelect(mode)}
            disabled={!mode.enabled}
          >
            <View style={styles.modeIconContainer}>
              {mode.id === 'face_scan' && <Text style={styles.modeIcon}>👤</Text>}
              {mode.id === 'palm_vein' && <Text style={styles.modeIcon}>✋</Text>}
              {mode.id === 'upi' && <Text style={styles.modeIcon}>📱</Text>}
              {mode.id === 'card' && <Text style={styles.modeIcon}>💳</Text>}
              {mode.id === 'netbanking' && <Text style={styles.modeIcon}>🏦</Text>}
            </View>
            <Text style={styles.modeName}>{mode.name}</Text>
            {!mode.enabled && (
              <Text style={styles.comingSoon}>Coming Soon</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#10b981',
    padding: 30,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 16,
    color: '#d1fae5',
    marginBottom: 10,
  },
  amount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#d1fae5',
  },
  modesContainer: {
    padding: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  modeCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  modeCardDisabled: {
    opacity: 0.5,
  },
  modeIconContainer: {
    marginBottom: 15,
  },
  modeIcon: {
    fontSize: 50,
  },
  modeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  comingSoon: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 5,
    fontStyle: 'italic',
  },
});
