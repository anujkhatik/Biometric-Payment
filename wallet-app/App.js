import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './app/state/AuthContext';

// Screens
import OnboardingScreen from './app/screens/OnboardingScreen';
import LoginScreen from './app/screens/LoginScreen';
import RegisterScreen from './app/screens/RegisterScreen';
import KYCScreen from './app/screens/KYCScreen';
import FaceEnrollmentScreen from './app/screens/FaceEnrollmentScreen';
import LinkBankScreen from './app/screens/LinkBankScreen';
import DashboardScreen from './app/screens/DashboardScreen';
import ScanQRScreen from './app/screens/ScanQRScreen';
import TransactionHistoryScreen from './app/screens/TransactionHistoryScreen';
import ProfileScreen from './app/screens/ProfileScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Onboarding"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#6366f1',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Onboarding" 
            component={OnboardingScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="KYC" component={KYCScreen} />
          <Stack.Screen name="FaceEnrollment" component={FaceEnrollmentScreen} />
          <Stack.Screen name="LinkBank" component={LinkBankScreen} />
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen}
            options={{ headerLeft: null }}
          />
          <Stack.Screen name="ScanQR" component={ScanQRScreen} />
          <Stack.Screen name="TransactionHistory" component={TransactionHistoryScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
