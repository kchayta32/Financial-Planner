import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.app.financialplanner',
    appName: 'FinancialPlanner',
    webDir: 'dist',
    server: {
        androidScheme: 'https'
    }
};

export default config;
