import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadKYC } from '../services/api';
import { useAuth } from '../state/AuthContext';

export default function KYCScreen({ navigation }) {
  const [aadharImage, setAadharImage] = useState(null);
  const [panImage, setPanImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const pickImage = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera roll access is required');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      if (type === 'aadhar') {
        setAadharImage(result.assets[0].uri);
      } else {
        setPanImage(result.assets[0].uri);
      }
    }
  };

  const handleSubmit = async () => {
    if (!aadharImage || !panImage) {
      Alert.alert('Error', 'Please upload both Aadhar and PAN images');
      return;
    }

    setLoading(true);
    try {
      // Upload Aadhar
      await uploadKYC(aadharImage, user.userId, 'aadhar');
      // Upload PAN
      await uploadKYC(panImage, user.userId, 'pan');
      
      Alert.alert('Success', 'KYC documents uploaded successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('FaceEnrollment') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to upload KYC documents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>KYC Verification</Text>
      <Text style={styles.subtitle}>Upload your identity documents</Text>

      <View style={styles.uploadSection}>
        <Text style={styles.label}>Aadhar Card *</Text>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => pickImage('aadhar')}
        >
          {aadharImage ? (
            <Image source={{ uri: aadharImage }} style={styles.imagePreview} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Text style={styles.uploadIcon}>📄</Text>
              <Text style={styles.uploadText}>Tap to upload Aadhar</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.uploadSection}>
        <Text style={styles.label}>PAN Card *</Text>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => pickImage('pan')}
        >
          {panImage ? (
            <Image source={{ uri: panImage }} style={styles.imagePreview} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Text style={styles.uploadIcon}>📄</Text>
              <Text style={styles.uploadText}>Tap to upload PAN</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Submit KYC</Text>
        )}
      </TouchableOpacity>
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
  uploadSection: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 12,
  },
  uploadButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  uploadIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  uploadText: {
    fontSize: 16,
    color: '#6b7280',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  button: {
    backgroundColor: '#6366f1',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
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
