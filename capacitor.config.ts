import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yamscripts.app',
  appName: 'YAM Scripts',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
    // To enable remote live updates from a public custom domain later, uncomment `url`:
    // url: 'https://your-public-domain.com',
    allowNavigation: [
      '*.run.app',
      'wa.me',
      'api.whatsapp.com',
      't.me',
      'facebook.com',
      'youtube.com',
      '*.firebaseapp.com',
      'accounts.google.com',
      'apis.google.com',
      '*.googleusercontent.com'
    ]
  },
  android: {
    backgroundColor: '#080d1a',
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true
  }
};

export default config;
