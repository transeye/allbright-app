import Purchases from 'react-native-purchases';
import dayjs from 'dayjs';
import config from '../../config';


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
  const URL_PATH = `/api/stripe/subscription?stripe_id=${stripeId}&status=active`;
  const stripeInfo = await (await fetch(URL_PATH)).json();
  if (!stripeInfo?.data?.length) return false;
  const [ subscription ] = stripeInfo.data;
  const {current_period_end, plan} = subscription;
  const isClub = (plan.name === 'Club Membership (Web Funnel)') || (plan.name === 'Club Digital Subscription');
  const isNotExpired = (current_period_end > dayjs().unix());
  return isClub && isNotExpired;
}
