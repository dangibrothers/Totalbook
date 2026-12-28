// Capacitor config to package TotalBook into an Android APK
// See APK_BUILD_GUIDE.md for step-by-step commands.
const config = {
  appId: 'in.totalbook.app',
  appName: 'TotalBook',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FAF8F3',
  },
};

export default config;
