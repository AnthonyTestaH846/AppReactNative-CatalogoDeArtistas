import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HeaderBackButton } from '@react-navigation/elements';

import HomeScreen from '../screens/HomeScreen';
import InfoScreen from '../screens/InfoScreen';
import MapaScreen from '../screens/MapaScreen';
import MapaLocalScreen from '../screens/MapaLocalScreen';
import FavoritoScreen from '../screens/FavoritoScreen';
import PerfilScreen from '../screens/PerfilScreen';
import ArtistaFormScreen from '../screens/artistas/ArtistaFormScreen';
import ArtistaListScreen from '../screens/artistas/ArtistaListScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// estilo do cabeçalho
const headerDourado = {
  headerStyle: { backgroundColor: '#D99A2B' },
  headerTintColor: '#2B1B00',
  headerTitleStyle: { fontWeight: 'bold' },
};

// ABA 1 Listagem: lista -> formulário / informações -> mapa
function ListagemStack() {
  return (
    <Stack.Navigator
      initialRouteName="ArtistaListScreen"
      screenOptions={headerDourado}>
      <Stack.Screen
        name="ArtistaListScreen"
        component={ArtistaListScreen}
        options={{ title: 'Listagem' }}
      />
      {/* o título muda: veio artista no parâmetro = Editar, senão = Cadastrar */}
      <Stack.Screen
        name="ArtistaFormScreen"
        component={ArtistaFormScreen}
        options={({ route }) => ({
          title: route.params?.dado ? 'Editar' : 'Cadastrar',
        })}
      />
      <Stack.Screen
        name="InfoScreen"
        component={InfoScreen}
        options={{ title: 'Informações' }}
      />
      <Stack.Screen
        name="MapaScreen"
        component={MapaScreen}
        options={{ title: 'Mapa' }}
      />
      <Stack.Screen
        name="MapaLocalScreen"
        component={MapaLocalScreen}
        options={{ title: 'Escolher Local' }}
      />
    </Stack.Navigator>
  );
}

// ABA 2 Favoritos: lista de favoritos -> informações
function FavoritoStack() {
  return (
    <Stack.Navigator
      initialRouteName="FavoritoScreen"
      screenOptions={headerDourado}>
      <Stack.Screen
        name="FavoritoScreen"
        component={FavoritoScreen}
        options={{ title: 'Meus Artistas' }}
      />
      <Stack.Screen
        name="InfoScreen"
        component={InfoScreen}
        options={{ title: 'Informações' }}
      />
      <Stack.Screen
        name="MapaScreen"
        component={MapaScreen}
        options={{ title: 'Mapa' }}
      />
    </Stack.Navigator>
  );
}

// As 3 abas da parte de baixo
function Abas({ route }) {
  return (
    <Tab.Navigator
      initialRouteName="Listagem"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#E0C9A0' },
        tabBarActiveTintColor: '#9A6700',
        tabBarInactiveTintColor: '#8C8C8C',
      }}>
      <Tab.Screen
        name="Listagem"
        component={ListagemStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="format-list-bulleted"
              color={color}
              size={size}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Favoritos"
        component={FavoritoStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="heart" color={color} size={size} />
          ),
        }}
      />
      {/* ABA 3 Perfil: recebe o nome digitado no Home (initialParams) */}
      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        initialParams={{ nome: route.params?.nome }}
        options={({ navigation }) => ({
          ...headerDourado,
          headerShown: true,
          // seta de voltar
          headerLeft: ({ tintColor }) => (
            <HeaderBackButton
              tintColor={tintColor}
              onPress={() => navigation.navigate('Listagem')}
            />
          ),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account" color={color} size={size} />
          ),
        })}
      />
    </Tab.Navigator>
  );
}

// RAIZ Home sem aba -> Principal
export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Principal" component={Abas} />
    </Stack.Navigator>
  );
}
