import Purchases from 'react-native-purchases';
import dayjs from 'dayjs';
import config from '../../config';


export default async (userState) => {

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
  const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=all`;
  const { data: subs } = await (await fetch(URL_PATH)).json();

  if (!subs?.length) return false;
  const isActive = subs.some(sub => sub.status === 'active');
  const getStatus = sub => ['canceled', 'past_due'].some(string => string.includes(sub.status));
  const isBeforeEnd = subs.some(sub => sub.current_period_end > dayjs().unix() && getStatus(sub));
  if (isActive || isBeforeEnd) return true;
  return false;
};

