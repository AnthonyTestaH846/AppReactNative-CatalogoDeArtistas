import { Platform, StyleSheet } from 'react-native';
import { Button, Dialog, Portal } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';

// Opções usadas ao escolher a foto
const opcoes = { allowsEditing: true, aspect: [1, 1], quality: 0.7 };

// No iOS a câmera/galeria não abre se a janelinha ainda estiver fechando,
// então esperamos ela sumir de verdade antes de abrir
const esperarJanelaFechar = () =>
  new Promise((resolve) =>
    setTimeout(resolve, Platform.OS === 'ios' ? 700 : 0)
  );

// Abre a galeria do celular. Devolve o endereço (uri) da foto ou null.
export async function abrirGaleria() {
  try {
    await esperarJanelaFechar();
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      alert('Precisamos de acesso à galeria para escolher a foto');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync(opcoes);
    return result.canceled ? null : result.assets[0].uri;
  } catch (error) {
    alert('Erro ao abrir a galeria: ' + (error.message || error));
    return null;
  }
}

// Abre a camera devolve o endereço (uri) da foto ou null.
export async function abrirCamera() {
  // na web não existe câmera daí abre a galeria
  if (Platform.OS === 'web') return abrirGaleria();

  try {
    await esperarJanelaFechar();

    // pede permissão da câmera (no iOS aparece o aviso na primeira vez)
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      alert(
        'Precisamos de acesso à câmera para tirar a foto. Libere em Ajustes > Expo Go > Câmera'
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync(opcoes);
    return result.canceled ? null : result.assets[0].uri;
  } catch (error) {
    // mostra o erro de verdade (ex.: simulador do iOS não tem câmera)
    alert('Erro ao abrir a câmera: ' + (error.message || error));
    return null;
  }
}

// Janela com as duas opções (Foto ou galeria)
export default function FotoDialog({
  visible,
  onDismiss,
  onCamera,
  onGaleria,
}) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Icon icon="image-plus" />
        <Dialog.Title style={styles.titulo}>Escolher foto</Dialog.Title>
        <Dialog.Content>
          <Button
            mode="contained"
            icon="camera"
            onPress={onCamera}
            style={styles.botao}>
            Tirar foto
          </Button>
          <Button mode="outlined" icon="image" onPress={onGaleria}>
            Escolher da galeria
          </Button>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancelar</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  titulo: { textAlign: 'center' },
  botao: { marginBottom: 12 },
});
