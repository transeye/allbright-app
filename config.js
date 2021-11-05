'use strict';

export const isProd = process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_BACKEND === 'prod';

export default {

  /* The AllBright Firebase auth user ID */
  ALLBRIGHT: 'f6effedad55debd98fbdc801cf03a407',


  // BASE_PATH: 'http://localhost:3000',
  BASE_PATH: 'https://www.allbrightcollective.com',


  CAT_BASE: 'https://api.revenuecat.com/v1/subscribers',
  CAT_PUBLIC_KEY: 'FXYprPgMuzuzcFITzgQqPeMYOfyvxdCH',


  // https://dashboard.stripe.com/test/apikeys
  STRIPE_PUBLIC: 'pk_live_253akUoUacK8ftpI4Upi1lLB',
  CLUB_PRODUCT_ID: 'prod_IrqMyyfUgWRpD2',
  DIGIAL_PRODUCT_ID: 'prod_IrqSF0cmCS7dEI',

  SENTRY_DSN: 'https://3b52d2c813bd4be2b49e1d1c1f3d8487@o647082.ingest.sentry.io/5759558',

  STREAM_PUBLIC: '3suahg46tpm9',
  STREAM_APP_ID: '1117468',


  SENDBIRD_APP_ID: '63874EE3-A924-416B-8766-F63916974751',


  CONTENTFUL_SPACE: '85g588t6vqjb',
  CONTENTFUL_TOKEN: 'wIB7hN1Um5LAjnEHcikfEYCjbmaqYJ2B_DaPqirgbCE',
};
