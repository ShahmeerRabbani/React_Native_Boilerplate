import Toast from 'react-native-toast-message';

export const showSuccess = (msg: string, title = 'Success') =>
  Toast.show({ type: 'success', text1: title, text2: msg });

export const showError = (msg: string, title = 'Error') =>
  Toast.show({ type: 'error', text1: title, text2: msg });

export const showInfo = (msg: string, title = 'Info') =>
  Toast.show({ type: 'info', text1: title, text2: msg });

export const toast = {
  success: showSuccess,
  error: showError,
  info: showInfo,
  dismiss: () => Toast.hide(),
};
