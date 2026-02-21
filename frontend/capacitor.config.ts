import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.shareit.app',
  appName: 'Shareit',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Uncomment for development with local backend:
    // url: 'http://10.0.2.2:3001', // For Android Emulator
    // url: 'http://192.168.1.x:3001', // For physical device (replace with your PC IP)
    // cleartext: true, // Allow HTTP connections
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#0f172a',
      showSpinner: false,
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0f172a',
    },
  },
};

export default config;
