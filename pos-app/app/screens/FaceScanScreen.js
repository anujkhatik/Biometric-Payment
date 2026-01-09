import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { matchBiometric } from '../services/api';
import { useAuth } from '../state/AuthContext';

export default function FaceScanScreen({ navigation, route }) {
  const { amount, paymentMode, faceImageBase64, livenessPassed } = route.params;
  const [processing, setProcessing] = useState(true);
  const { user } = useAuth();

  React.useEffect(() => {
    processFacePayment();
  }, []);

  const processFacePayment = async () => {
    try {
      if (!livenessPassed) {
        navigation.navigate('PaymentResult', {
          amount,
          paymentMode,
          success: false,
          message: 'Liveness check failed',
        });
        return;
      }

      const result = await matchBiometric(
        user.merchantId || user.userId,
        amount,
        faceImageBase64,
        true
      );

      if (result.matched && result.transaction_id) {
        navigation.navigate('PaymentResult', {
          amount,
          paymentMode,
          success: true,
          transactionId: result.transaction_id,
          message: result.message || 'Payment successful',
          userId: result.user_id,
        });
      } else {
        navigation.navigate('PaymentResult', {
          amount,
          paymentMode,
          success: false,
          message: result.message || 'Face not recognized',
        });
      }
    } catch (error) {
      console.error('Face payment error:', error);
      navigation.navigate('PaymentResult', {
        amount,
        paymentMode,
        success: false,
        message: 'Payment processing failed',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.statusText}>Processing Payment...</Text>
        <Text style={styles.subText}>Matching face biometric</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 20,
  },
  subText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 10,
  },
});
