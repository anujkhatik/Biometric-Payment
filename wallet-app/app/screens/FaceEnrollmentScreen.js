import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera } from 'expo-camera';
import { enrollFace } from '../services/api';
import { useAuth } from '../state/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function FaceEnrollmentScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [loading, setLoading] = useState(false);
  const [accountNumber, setAccountNumber] = useState('');
  const cameraRef = useRef(null);
  const { user } = useAuth();

  React.useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
    
    // Load saved account number
    AsyncStorage.getItem('linked_account').then((acc) => {
      if (acc) setAccountNumber(acc);
    });
  }, []);

  const captureFace = async () => {
    if (!accountNumber) {
      Alert.alert('Error', 'Please link a bank account first');
      navigation.navigate('LinkBank');
      return;
    }

    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    setLoading(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
        skipProcessing: false,
      });

      if (photo && photo.base64) {
        const base64Image = `data:image/jpeg;base64,${photo.base64}`;
        
        const result = await enrollFace(user.userId, accountNumber, base64Image);
        
        if (result.success) {
          Alert.alert('Success', 'Face enrolled successfully!', [
            { text: 'OK', onPress: () => navigation.navigate('Dashboard') }
          ]);
        } else {
          Alert.alert('Error', result.message || 'Face enrollment failed');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture face. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission is required</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraContainer}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          type={Camera.Constants.Type.front}
          ratio="16:9"
        >
          <View style={styles.overlay}>
            <View style={styles.faceGuide}>
              <Text style={styles.guideText}>Position your face within the frame</Text>
            </View>
          </View>
        </Camera>
      </View>

      <View style={styles.controls}>
        <Text style={styles.instructions}>
          Make sure your face is well-lit and clearly visible
        </Text>
        
        <TouchableOpacity
          style={[styles.captureButton, loading && styles.buttonDisabled]}
          onPress={captureFace}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.captureButtonText}>Capture Face</Text>
          )}
        </TouchableOpacity>

        {!accountNumber && (
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('LinkBank')}
          >
            <Text style={styles.linkButtonText}>Link Bank Account First</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceGuide: {
    width: 250,
    height: 300,
    borderWidth: 2,
    borderColor: '#6366f1',
    borderRadius: 20,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  guideText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
  },
  controls: {
    backgroundColor: '#fff',
    padding: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  instructions: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  captureButton: {
    backgroundColor: '#6366f1',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkButton: {
    marginTop: 15,
    padding: 15,
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#6366f1',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
