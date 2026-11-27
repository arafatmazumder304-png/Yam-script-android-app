import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yamcloth.app',
  appName: 'YAM FASHION',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    hostname: 'gen-lang-client-0484949351.web.app',
    cleartext: true,
    // To enable remote live updates from a public custom domain later, uncomment `url`:
    // url: 'https://your-public-domain.com',
    allowNavigation: [
      '*.run.app',
      'wa.me',
      'api.whatsapp.com',
      't.me',
      'facebook.com',
      'youtube.com'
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
