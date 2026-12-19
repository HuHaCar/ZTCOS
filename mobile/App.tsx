import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { ToastProvider } from './src/components/CosUI';
import { AppDataProvider } from './src/data/AppData';
import { NavProvider, useNav } from './src/navigation/NavContext';
import CheckInScreen from './src/screens/CheckInScreen';
import CustomerDetailScreen from './src/screens/CustomerDetailScreen';
import KnowledgeScreen from './src/screens/KnowledgeScreen';
import LoginScreen from './src/screens/LoginScreen';
import MainScreen from './src/screens/MainScreen';
import NewFollowScreen from './src/screens/NewFollowScreen';
import NewLeadScreen from './src/screens/NewLeadScreen';
import NewPlanScreen from './src/screens/NewPlanScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import SearchScreen from './src/screens/SearchScreen';
import VisitPlansScreen from './src/screens/VisitPlansScreen';
import { colors } from './src/theme';

// Maps the lightweight navigation stack to screen components.
function AppStack() {
  const { current } = useNav();

  switch (current.name) {
    case 'plans':
      return <VisitPlansScreen />;
    case 'checkin':
      return <CheckInScreen />;
    case 'customerDetail':
      return <CustomerDetailScreen customerId={current.customerId} />;
    case 'newLead':
      return <NewLeadScreen />;
    case 'newPlan':
      return <NewPlanScreen />;
    case 'newFollow':
      return <NewFollowScreen customerId={current.customerId} />;
    case 'reminders':
      return <RemindersScreen />;
    case 'knowledge':
      return <KnowledgeScreen />;
    case 'search':
      return <SearchScreen />;
    case 'main':
    default:
      return <MainScreen />;
  }
}

function RootRouter() {
  const { status } = useAuth();

  // While restoring a stored session, show a neutral gradient splash.
  if (status === 'restoring') {
    return (
      <LinearGradient
        colors={[colors.brandStart, colors.brandBlue, colors.brandEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.splash}>
        <ActivityIndicator color="#FFFFFF" size="large" />
      </LinearGradient>
    );
  }

  if (status !== 'signedIn') {
    return <LoginScreen />;
  }

  return (
    <NavProvider>
      <AppDataProvider>
        <AppStack />
      </AppDataProvider>
    </NavProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <View style={styles.flex}>
        {/* Dark status bar icons on light screens; Home/Btn headers set their own contrast. */}
        <StatusBar style="dark" />
        <ToastProvider>
          <AuthProvider>
            <RootRouter />
          </AuthProvider>
        </ToastProvider>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
