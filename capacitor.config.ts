import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.avinav.avivault',
  appName: 'AviVault',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
