const { withAndroidManifest } = require('@expo/config-plugins');

// react-native-android-notification-listener ships its own AndroidManifest.xml
// with android:allowBackup="false", which conflicts with Expo's default
// android:allowBackup="true" and fails Gradle's manifest merge. This plugin
// tells the merger to keep our app's value.
module.exports = function withAllowBackupFix(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';

    const application = manifest.application[0];
    application.$['android:allowBackup'] = 'true';
    application.$['tools:replace'] = 'android:allowBackup';

    return config;
  });
};
