import dayjs from 'dayjs';
import config from '../../config';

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

export default async (userState) => {

  if (!userState?.stripeCustomerId) return false;
  const stripeId = userState?.stripeCustomerId;
  const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=all`;
  const subs = await (await fetch(URL_PATH)).json();
  if (!subs?.data?.length) return false;

  for (let sub of subs.data) {
    const isClub = CLUB_PROD.includes(sub.plan.product);
    const getStatus = subscription => ['active', 'canceled', 'past_due'].some(string => string.includes(subscription.status));
    const isNotExpired = (sub.current_period_end > dayjs().unix() && getStatus(sub));
    if (isClub && isNotExpired) return true;
  }
  return false;
};

