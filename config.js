'use strict';

export const isProd = process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_BACKEND === 'prod';

export default {

  /* The AllBright Firebase auth user ID */
  ALLBRIGHT: 'f6effedad55debd98fbdc801cf03a407',


  // BASE_PATH: 'http://localhost:3000',
  BASE_PATH: 'https://www.allbrightcollective.com',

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

  STREAM_PUBLIC: '3suahg46tpm9',
  STREAM_APP_ID: '1117468',


  SENDBIRD_APP_ID: '63874EE3-A924-416B-8766-F63916974751',


  CONTENTFUL_SPACE: '85g588t6vqjb',
  CONTENTFUL_TOKEN: 'wIB7hN1Um5LAjnEHcikfEYCjbmaqYJ2B_DaPqirgbCE',
};
