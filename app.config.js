const extra = {
  eas: {
    projectId: process.env.EAS_PROJECT_ID || 'replace-with-eas-project-id',
  },
  firebaseApiKey: process.env.FIREBASE_API_KEY || process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  firebaseAuthDomain:
    process.env.FIREBASE_AUTH_DOMAIN || process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  firebaseProjectId:
    process.env.FIREBASE_PROJECT_ID || process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  firebaseStorageBucket:
    process.env.FIREBASE_STORAGE_BUCKET || process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  firebaseMessagingSenderId:
    process.env.FIREBASE_MESSAGING_SENDER_ID ||
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    '',
  firebaseAppId: process.env.FIREBASE_APP_ID || process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  googleWebClientId:
    process.env.GOOGLE_WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
  googleIosClientId:
    process.env.GOOGLE_IOS_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
  googleAndroidClientId:
    process.env.GOOGLE_ANDROID_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  googlePlayPackageName: process.env.GOOGLE_PLAY_PACKAGE_NAME || 'app.aureum.readings',
  functionsUrl: process.env.FUNCTIONS_URL || process.env.EXPO_PUBLIC_FUNCTIONS_URL || '',
  advisorEmail: process.env.ADVISOR_EMAIL || process.env.EXPO_PUBLIC_ADVISOR_EMAIL || 'advisor@aureum.app',
};

module.exports = {
  expo: {
    name: 'Aureum',
    slug: 'aureum',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'aureum',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    splash: {
      image: './assets/images/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#0A0A0A',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'app.aureum.readings',
      infoPlist: {
        NSPhotoLibraryUsageDescription:
          'Aureum uses your photos so you can attach pictures to a reading.',
        NSCameraUsageDescription: 'Aureum uses the camera so you can attach pictures to a reading.',
        UIBackgroundModes: ['remote-notification'],
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#0A0A0A',
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundImage: './assets/images/android-icon-background.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      package: 'app.aureum.readings',
      permissions: [
        'android.permission.POST_NOTIFICATIONS',
        'android.permission.CAMERA',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.READ_MEDIA_IMAGES',
        'com.android.vending.BILLING',
      ],
    },
    web: {
      bundler: 'metro',
      output: 'single',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      'expo-secure-store',
      'expo-font',
      [
        'expo-image-picker',
        {
          photosPermission: 'Aureum uses your photos so you can attach pictures to a reading.',
          cameraPermission: 'Aureum uses the camera so you can attach pictures to a reading.',
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/images/icon.png',
          color: '#D4AF37',
          defaultChannel: 'orders',
        },
      ],
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          resizeMode: 'contain',
          backgroundColor: '#0A0A0A',
        },
      ],
      'expo-image',
    ],
    experiments: {
      typedRoutes: true,
    },
    extra,
  },
};
