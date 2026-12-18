import * as React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';

// Janelinha reutilizável: se vier onConfirm mostra Cancelar + Confirmar,
// senão mostra só o botão ok (usado nos avisos de sucesso)
const AppDialog = ({
  visible,
  title,
  message,
  icon = 'alert',
  onDismiss,
  onConfirm,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  okLabel = 'ok',
}) => {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Icon icon={icon} />
        <Dialog.Title style={styles.title}>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">{message}</Text>
        </Dialog.Content>
        <Dialog.Actions>
          {onConfirm ? (
            <>
              <Button onPress={onDismiss}>{cancelLabel}</Button>
              <Button onPress={onConfirm}>{confirmLabel}</Button>
            </>
          ) : (
            <Button onPress={onDismiss}>{okLabel}</Button>
          )}
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
  },
});

export default AppDialog;
