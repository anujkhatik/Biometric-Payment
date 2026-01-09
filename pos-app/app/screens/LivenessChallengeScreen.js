import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera } from 'expo-camera';

/**
 * Liveness Challenge Screen
 * Implements behavioral challenges: Blink detection and Head turn detection
 * For prototype, uses simplified JS-based detection
 */

export default function LivenessChallengeScreen({ navigation, route }) {
  const { amount, paymentMode } = route.params;
  const [hasPermission, setHasPermission] = useState(null);
  const [challengeStep, setChallengeStep] = useState(0); // 0: blink, 1: turn head
  const [challengeStatus, setChallengeStatus] = useState('ready'); // ready, active, completed, failed
  const [blinkCount, setBlinkCount] = useState(0);
  const [headTurned, setHeadTurned] = useState(false);
  const [timer, setTimer] = useState(5);
  const cameraRef = useRef(null);
  const timerRef = useRef(null);

  const challenges = [
    { type: 'blink', instruction: 'Blink Twice', target: 2 },
    { type: 'head_turn', instruction: 'Turn Head Left, Then Right', target: 1 },
  ];

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    if (challengeStatus === 'active' && timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer(timer - 1);
      }, 1000);
    } else if (timer === 0 && challengeStatus === 'active') {
      handleChallengeTimeout();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timer, challengeStatus]);

  const startChallenge = () => {
    setChallengeStatus('active');
    setTimer(5);
    setBlinkCount(0);
    setHeadTurned(false);
  };

  const handleChallengeTimeout = () => {
    setChallengeStatus('failed');
    Alert.alert('Challenge Failed', 'Time limit exceeded. Please try again.', [
      { text: 'Retry', onPress: () => resetChallenge() }
    ]);
  };

  const resetChallenge = () => {
    setChallengeStep(0);
    setChallengeStatus('ready');
    setTimer(5);
    setBlinkCount(0);
    setHeadTurned(false);
  };

  const simulateBlink = () => {
    // For prototype, manual button press simulates blink
    // In production, use face detection ML model
    if (challengeStatus === 'active' && challengeStep === 0) {
      const newCount = blinkCount + 1;
      setBlinkCount(newCount);
      
      if (newCount >= challenges[0].target) {
        // Blink challenge completed
        setChallengeStep(1);
        setChallengeStatus('ready');
        Alert.alert('Success', 'Blink challenge completed!', [
          { text: 'Continue', onPress: () => startChallenge() }
        ]);
      }
    }
  };

  const simulateHeadTurn = () => {
    // For prototype, manual button press simulates head turn
    // In production, use head pose estimation
    if (challengeStatus === 'active' && challengeStep === 1) {
      setHeadTurned(true);
      setChallengeStatus('completed');
      completeLivenessChallenge();
    }
  };

  const completeLivenessChallenge = async () => {
    // Capture face frame and proceed to payment
    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
          skipProcessing: false,
        });

        if (photo && photo.base64) {
          const base64Image = `data:image/jpeg;base64,${photo.base64}`;
          
          // Navigate to face scan screen with captured image
          navigation.navigate('FaceScan', {
            amount,
            paymentMode,
            faceImageBase64: base64Image,
            livenessPassed: true,
          });
        } else {
          Alert.alert('Error', 'Failed to capture face');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete challenge');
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
        <Text style={styles.errorText}>Camera permission required</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentChallenge = challenges[challengeStep];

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
              <Text style={styles.guideText}>Keep face within frame</Text>
            </View>
          </View>
        </Camera>
      </View>

      <View style={styles.challengeContainer}>
        <View style={styles.challengeHeader}>
          <Text style={styles.challengeTitle}>Liveness Challenge</Text>
          {challengeStatus === 'active' && (
            <Text style={styles.timer}>⏱ {timer}s</Text>
          )}
        </View>

        <View style={styles.instructionBox}>
          <Text style={styles.instructionText}>
            {challengeStep === 0 && !headTurned
              ? `Challenge ${challengeStep + 1}/2: ${currentChallenge.instruction}`
              : `Challenge ${challengeStep + 1}/2: ${currentChallenge.instruction}`}
          </Text>
          
          {challengeStep === 0 && (
            <Text style={styles.progressText}>
              Blinks: {blinkCount}/{challenges[0].target}
            </Text>
          )}
          
          {challengeStep === 1 && (
            <Text style={styles.progressText}>
              Status: {headTurned ? 'Completed ✓' : 'Waiting...'}
            </Text>
          )}
        </View>

        {challengeStatus === 'ready' && (
          <TouchableOpacity style={styles.startButton} onPress={startChallenge}>
            <Text style={styles.startButtonText}>
              {challengeStep === 0 ? 'Start Blink Challenge' : 'Start Head Turn Challenge'}
            </Text>
          </TouchableOpacity>
        )}

        {challengeStatus === 'active' && challengeStep === 0 && (
          <TouchableOpacity style={styles.actionButton} onPress={simulateBlink}>
            <Text style={styles.actionButtonText}>Simulate Blink</Text>
            <Text style={styles.actionHint}>(Tap when you blink)</Text>
          </TouchableOpacity>
        )}

        {challengeStatus === 'active' && challengeStep === 1 && (
          <TouchableOpacity style={styles.actionButton} onPress={simulateHeadTurn}>
            <Text style={styles.actionButtonText}>Simulate Head Turn</Text>
            <Text style={styles.actionHint}>(Tap after turning head)</Text>
          </TouchableOpacity>
        )}

        {challengeStatus === 'completed' && (
          <View style={styles.completedContainer}>
            <Text style={styles.completedText}>✓ Challenge Completed</Text>
            <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 20 }} />
            <Text style={styles.processingText}>Processing...</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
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
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceGuide: {
    width: 250,
    height: 300,
    borderWidth: 2,
    borderColor: '#10b981',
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
  challengeContainer: {
    backgroundColor: '#fff',
    padding: 25,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  challengeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  timer: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ef4444',
  },
  instructionBox: {
    backgroundColor: '#eff6ff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e40af',
    textAlign: 'center',
    marginBottom: 10,
  },
  progressText: {
    fontSize: 16,
    color: '#3b82f6',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#10b981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionButton: {
    backgroundColor: '#3b82f6',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionHint: {
    color: '#dbeafe',
    fontSize: 12,
    marginTop: 5,
  },
  completedContainer: {
    alignItems: 'center',
    padding: 20,
  },
  completedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  processingText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 10,
  },
  cancelButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#10b981',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 30,
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 20,
  },
});
