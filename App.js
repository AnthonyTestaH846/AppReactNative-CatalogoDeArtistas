import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';
import { tema } from './src/config/tema';

// SafeAreaProvider, áreas seguras, PaperProvider,tema, e NavigationContainer telas
export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={tema}>
        <StatusBar style="dark" />
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
