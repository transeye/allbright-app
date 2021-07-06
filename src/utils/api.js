import Purchases from 'react-native-purchases';
import dayjs from 'dayjs';
import config from '../../config';


/**
 *
 *
 *
 */
const CLUB_PROD = [
  'prod_HEaURaZeK9OAi0', // Club Digital Subscription
  'prod_IFg37V0wvkyh1h', // Club Membership (Web Funnel)
  'prod_IN8QBSun9BszUB', // Club Memberships (Legacy)
  'prod_Jb2ZKyaQxlcTWb', // Corporate Club Membership (Equality Forward)
  'prod_JIjkyhBoWdI6aL', // AllBright HUB Office, Room 2 & 3
  'prod_JKwUIqvkFj2Tpg', // Corporate Quarterly, London Club
  'prod_JQbFjspxtKHWm6', // AB Mayfair HUB
  'prod_JQdkCdlU7pOZE4', // Mayfair Club
  'prod_JVt2mw16ndjHTu', // AllBright HUB Office 1
];


/**
 *
 *
 *
 */
export const onCheckIsPaying = async (userState) => {

  /**
   *  Check RevenueCat in case the user has
   *  paid through apple pay.
   *
   */
  const revId = userState?.pg ? `production-${userState?.pg}` : userState?.id;
  await Purchases.setup(config.CAT_PUBLIC_KEY, revId);
  const revInfo = await Purchases.getPurchaserInfo();
  const hasProduct = revInfo.allPurchasedProductIdentifiers.length > 0;
  const isValid = dayjs(revInfo.latestExpirationDate).unix() > dayjs().unix();
  if (hasProduct && isValid) return true;

  /**
   *  Check Stripe in case the user has paid
   *  using the website instead.
   *
   */
  if (!userState?.stripeCustomerId) return false;
  const stripeId = userState?.stripeCustomerId;
  const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=active`;
  const stripeInfo = await (await fetch(URL_PATH)).json();
  if (!stripeInfo?.data?.length) return false;
  const [ subscription ] = stripeInfo.data;
  return subscription.current_period_end > dayjs().unix();
}


/**
 *
 *
 *
 */
export const onCheckIsClub = async (userState) => {

  if (!userState?.stripeCustomerId) return false;
  const stripeId = userState?.stripeCustomerId;
  const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=active`;
  const stripeInfo = await (await fetch(URL_PATH)).json();
  if (!stripeInfo?.data?.length) return false;

  const products = stripeInfo.data.map(elm => elm.plan.product);
  const stats = stripeInfo.data.map(elm => elm.status);
  const isClub = products.some(currProd => CLUB_PROD.includes(currProd));
  const isActive = stats.some(currStatus => currStatus);
  return isClub && isActive;
}
