import dayjs from 'dayjs';
import axios from 'axios';
import * as Sentry from '@sentry/browser';

import config from '../../config';

export default async function getSubscription(userState = {}) {
  if (userState.registrationIntentType === 'CLUB')
    return {
      id: 'pending',
      isClub: true,
      next: '-',
      plan: '-',
      start: '-',
      type: 'PENDING' };

  if (userState.stripeCustomerId) {
    try {
      const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${userState.stripeCustomerId}&status=all`;
      const {data: stripeSubs} = await (await fetch(URL_PATH)).json();
      const activeStripeSubs = stripeSubs.filter((s) => s.status !== 'canceled');

      if (activeStripeSubs.length > 1){
        Sentry.captureMessage(
          `Customer ${userState.stripeCustomerId} has multiple active subscriptions`
        );
      }

      let subscription = {};
      for (let sub of activeStripeSubs) {
        const plan =
          sub.plan.interval === 'year'
            ? 'Annual'
            : sub.plan.interval_count === 3
            ? 'Quarterly'
            : 'Monthly';
        const isClub = config.CLUB_MEMBERSHIP_IDS.includes(sub.plan.product);
        const isActive = ['active', 'past_due', 'trialing'].includes(sub.status);
        if (isActive) {
          subscription = {
            id: sub.id,
            isCancelled: sub.cancel_at_period_end,
            isClub,
            next: formatDate(sub.current_period_end),
            plan,
            start: formatDate(sub.created),
            type: capitaliseString(sub.plan.name),
          };
          if (isClub) return {provider: 'stripe', ...subscription};
        }
      }
      if (subscription.id) return {provider: 'stripe', ...subscription};
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  const revenueCatUrl = `${config.CAT_BASE}/${userState.id}`;
  const headers = { Authorization: `Bearer ${config.CAT_PUBLIC_KEY}` };
  const auth = { headers };
  const revInfo = (await axios.get(revenueCatUrl, auth))?.data;
  const productId = Object.keys(revInfo.subscriber.subscriptions)?.[0];
  if (!productId) return null;

  const product = revInfo.subscriber.subscriptions[productId];
  const productDetails = productId.split('_');
  const plan = capitaliseString(productDetails[2]);
  const type = capitaliseString(productDetails[1]);

  return {
    provider: 'ios',
    type,
    next: formatDate(product.expires_date),
    start: formatDate(product.purchase_date),
    plan,
    id: userState.id,
  };
}

function formatDate(date) {
  const getDate = (d) => (isNaN(d) ? dayjs(d) : dayjs.unix(d));
  const toStr = (d) => `${d.$D}/${d.$M + 1}/${d.$y}`;
  return toStr(getDate(date));
}

function capitaliseString(string) {
  if (!string.trim()) return;
  const toCapitalise = (w) =>
    `${w[0].toUpperCase()}${w.slice(1)?.toLowerCase()}`;
  return string.trim().split(' ').map(toCapitalise).join(' ');
}
