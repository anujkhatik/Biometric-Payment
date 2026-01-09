import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './app/state/AuthContext';

// Screens
import LoginScreen from './app/screens/LoginScreen';
import HomeScreen from './app/screens/HomeScreen';
import EnterAmountScreen from './app/screens/EnterAmountScreen';
import PaymentModeScreen from './app/screens/PaymentModeScreen';
import FaceScanScreen from './app/screens/FaceScanScreen';
import LivenessChallengeScreen from './app/screens/LivenessChallengeScreen';
import PaymentResultScreen from './app/screens/PaymentResultScreen';
import HistoryScreen from './app/screens/HistoryScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#10b981',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Login" 
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ headerLeft: null }}
          />
          <Stack.Screen name="EnterAmount" component={EnterAmountScreen} />
          <Stack.Screen name="PaymentMode" component={PaymentModeScreen} />
          <Stack.Screen name="FaceScan" component={FaceScanScreen} />
          <Stack.Screen name="LivenessChallenge" component={LivenessChallengeScreen} />
          <Stack.Screen name="PaymentResult" component={PaymentResultScreen} />
          <Stack.Screen name="History" component={HistoryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
