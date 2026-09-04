import { AppRegistry, Platform } from 'react-native';
import { registerRootComponent } from 'expo';
import App from './App';

if (Platform.OS === 'android') {
  // This native module isn't present in Expo Go — only in a custom dev/production
  // build. Guard with try/catch so Expo Go keeps working normally without it.
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { RNAndroidNotificationListenerHeadlessJsName } = require('react-native-android-notification-listener');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { handleIncomingNotification } = require('./src/services/notificationCapture');
    AppRegistry.registerHeadlessTask(RNAndroidNotificationListenerHeadlessJsName, () => handleIncomingNotification);
  } catch {
    // Native module not available in this runtime (e.g. Expo Go) — skip silently.
  }
}

registerRootComponent(App);
