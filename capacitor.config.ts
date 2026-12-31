import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.hsi.marcadorjogos',
  appName: 'Marcador de Jogos',
  webDir: 'www',
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: '#ffffff'
    }
  }
};

export default config;
