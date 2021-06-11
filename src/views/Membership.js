import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Linking } from 'react-native';
import * as Navi from '@react-navigation/native';
import Purchases from 'react-native-purchases';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as u from '../utils';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
export default function Membership(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ currPayInfo, setCurrPayInfo ] = React.useState();
  const [ isLoading, setIsLoading ] = React.useState(false);
  React.useEffect(() => { onInit(); }, []);
  const isPaid = !!currPayInfo;
  const isCancel = currPayInfo?.isCancel;

  return (
    <S.Container>
      <BasicHeader name={'Membership'} />
      <S.Section>
        <T.XS>Membership status</T.XS>
        <U.Row>
          <S.Color isCancel={isCancel} isPaid={isPaid} />
          <U.Space width={10} />
          <T.CL opacity={1}>{isCancel ? 'Cancelled' : isPaid ? 'Active' : 'No Subscription'}</T.CL>
        </U.Row>
        {isPaid && (
          <React.Fragment>
            <U.Space height={20} />
            <T.XS>Membership type</T.XS>
            <T.CL opacity={1}>
              {currPayInfo?.type}
            </T.CL>
            <U.Space height={20} />
            <T.XS>Payment plan</T.XS>
            <T.CL opacity={1}>
              {currPayInfo?.recurrence}
            </T.CL>
            <U.Space height={20} />
            <T.XS>Next payment date</T.XS>
            <T.CL opacity={1}>
              {isCancel ? '-' : currPayInfo?.nextPay}
            </T.CL>
          </React.Fragment>
        )}
      </S.Section>
      {getInnerContent()}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    const onSubscribe = () => nav.navigate('Subscribe');
    const onAppleManage = () => Linking.openURL('itms-apps://apps.apple.com/account/subscriptions');
    const onCancel = () => nav.navigate('Membership.Cancel');

    if (isCancel) {
      return null;
    }

    if (!currPayInfo) {
      return (
        <S.TouchSection onPress={onSubscribe}>
          <T.C>JOIN ALLBRIGHT DIGITAL</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );
    }

    if (currPayInfo.provider === 'ios') {
      return (
        <S.TouchSection onPress={onAppleManage}>
          <T.C>MANAGE SUBSCRIPTION</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );
    }

    if (currPayInfo.provider === 'stripe') {
      return (
        <S.TouchSection onPress={onCancel}>
          <T.C>CANCEL MEMBERSHIP</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );
    }
  }

  /**
   *
   *
   *
   */
  async function onPressAction() {

    if (!userState.isPaid) return nav.navigate('Subscribe');
    return nav.navigate('Membership.Cancel');
  }

  /**
   *
   *
   *
   */
  async function onInit() {

    const revId = userState?.pg ? `production-${userState?.pg}` : userState?.id;
    await Purchases.setup(config.CAT_PUBLIC_KEY, revId);
    const currPayInfo = await Purchases.getPurchaserInfo();
    if (!R.isEmpty(currPayInfo.allPurchasedProductIdentifiers)) return onApplePay(currPayInfo);

    if (!userState?.stripeCustomerId) return;
    const stripeId = userState?.stripeCustomerId;
    const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=active`;
    const stripeInfo = await (await fetch(URL_PATH)).json();
    if (!R.isEmpty(stripeInfo?.data)) return onStripeInfo(stripeInfo);
  }

  /**
   *
   *
   *
   */
  function onApplePay(info) {

    if (info.allPurchasedProductIdentifiers.includes('APPSTORE_DIGITAL_QUARTERLY')) {
      return setCurrPayInfo({
        provider: 'ios',
        type: 'Digital Membership',
        recurrence: 'Quarterly (Every 3 Months)',
        nextPay: dayjs(info.latestExpirationDate).format('DD/MM/YY')
      });
    }

    if (info.allPurchasedProductIdentifiers.includes('APPSTORE_DIGITAL_YEARLY')) {
      return setCurrPayInfo({
        provider: 'ios',
        type: 'Digital Membership',
        recurrence: 'Annualy',
        nextPay: dayjs(info.latestExpirationDate).format('DD/MM/YY')
      });
    }
  }

  /**
   *
   *
   *
   */
  function onStripeInfo(info) {

    const [ subscription ] = info.data;
    const type = subscription?.plan?.name;
    const recurrence = subscription?.plan?.interval === 'year' ? 'Annual' : 'Monthly';
    const nextPay = dayjs.unix(subscription.current_period_end).format('DD/MM/YY');
    const isCancel = subscription.cancel_at_period_end;
    return setCurrPayInfo({provider: 'stripe', type, recurrence, nextPay, isCancel});
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.Section = styled.View`
  background: ${p => p.theme.bg.primo};
  padding: 10px 15px;
  margin-top: 20px;
`;

S.TouchSection = styled.TouchableOpacity`
  background: ${p => p.theme.bg.primo};
  padding: 15px 15px;
  margin-top: 20px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.Color = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 8px;
  background: ${p => p.isCancel ? 'rgb(250, 125, 0)' : p.isPaid ? 'rgb(6, 189, 182)' : 'rgb(235, 87, 87)'};
`;
