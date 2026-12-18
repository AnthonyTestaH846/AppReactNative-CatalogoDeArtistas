import { registerRootComponent } from 'expo';

import App from './App';

// chama o AppRegistry.registerComponent('main', () => App) e faz com que
// independente do lugar que abrir (Expo Go ou build) o app funcione
registerRootComponent(App);
