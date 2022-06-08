'use strict';
import { APP_ENV } from '@env';

export let isProd = APP_ENV !== 'dev';

console.debug('APP_ENV', APP_ENV);

export default {

  /* The AllBright Firebase auth user ID */
  ALLBRIGHT: 'f6effedad55debd98fbdc801cf03a407',

  // BASE_PATH: 'http://localhost:3000',
  BASE_PATH: isProd ? 'https://www.allbrightcollective.com' : 'https://allbright-web-dev.vercel.app',

  UNIVERSAL_LINKING_PREFIXES: [
    'https://www.allbrightcollective.com',
    'https://allbrightcollective.com',
  ],

  BUNDLE_ID: 'com.mightybell.allbright',

  CAT_BASE: 'https://api.revenuecat.com/v1/subscribers',
  CAT_PUBLIC_KEY: 'FXYprPgMuzuzcFITzgQqPeMYOfyvxdCH',


  // https://dashboard.stripe.com/test/apikeys
  STRIPE_PUBLIC: 'pk_live_253akUoUacK8ftpI4Upi1lLB',
  CLUB_MEMBERSHIP_IDS: isProd ? [
    'prod_JQdkCdlU7pOZE4', // Mayfair Club
    'prod_HEaURaZeK9OAi0', // Club Digital Subscription
    'prod_JKwUIqvkFj2Tpg', // Corporate Quarterly, London Club
    'prod_J8kwXusSQEJ7e9', // Club Membership Under 27
    'prod_IFg37V0wvkyh1h', // Club Membership (Web Funnel)
    'prod_Jb2ZKyaQxlcTWb', // Corporate Club Membership (Equality Forward)
    'prod_IN8QBSun9BszUB', // Club Memberships (Legacy)
    'prod_JIjkyhBoWdI6aL', // AllBright HUB Office, Room 2 & 3
    'prod_JQbFjspxtKHWm6', // AB Mayfair HUB
    'prod_JVt2mw16ndjHTu', // AllBright HUB Office 1
  ] : [
    'prod_JQG62PFNbAbrMR', // mayfair club
    'prod_IqMgImxv9MhSsX', // AllBright Club
    'prod_I80baKX827lXj4', // Test Club Membership
    'prod_IrqMyyfUgWRpD2', // club
    'prod_HEI4SPPe8sh1vl', // Club Digital Subscription
    'prod_IEuzWCvjKVeRvn', // Club Membership (Web Funnel)
    'prod_IN7wzULOC3k2Tt', // Club Memberships (Legacy)
  ],

  SENTRY_DSN: 'https://3b52d2c813bd4be2b49e1d1c1f3d8487@o647082.ingest.sentry.io/5759558',

  STREAM_PUBLIC: isProd ? '3suahg46tpm9' : '7ywxk55ygrpq',
  STREAM_APP_ID: isProd ? '1117468' : '1124042',


  FIREBASE: isProd ? {
    apiKey: 'AIzaSyA5knxokt6MN24qqLpdsUJd4lGf_YX7I2s',
    authDomain: 'allbright-496e8.firebaseapp.com',
    projectId: 'allbright-496e8',
    storageBucket: 'allbright-496e8.appspot.com',
    messagingSenderId: '812776786652',
    appId: '1:812776786652:web:3157ebdd6527bbd09e8219',
  } : {
    apiKey: 'AIzaSyAZLP-o1Qy5Yjmttu5XQVbA1jtle7CYAkk',
    authDomain: 'allbright-dev.firebaseapp.com',
    projectId: 'allbright-dev',
    storageBucket: 'allbright-dev.appspot.com',
    messagingSenderId: '627789850522',
    appId: '1:627789850522:web:b23153f835f77b70393c23',
  },
  
  MENTOR_ARTICLES: ['3CIyTTHnXYzEF5OV34gfGf', '3isa2jRvmWbt7eCS9iMpcT', '7xG3uXWFtrOEYgkCm4QWue']
};
