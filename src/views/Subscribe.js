import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Alert } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Purchases, { PURCHASE_TYPE } from 'react-native-purchases';
import AsyncStorage from '@react-native-async-storage/async-storage';
import analytics from '@react-native-firebase/analytics';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import * as Sentry from '@sentry/react-native';


const NOTCH = DeviceInfo.hasNotch();
const LINK_TERMS = `${config.BASE_PATH}/terms-conditions`;

const PRICE = {
  H: { a: '£99.99', b:  '£8.33/MONTH' },
  L: { a: '£39.99', b: '£13.33/MONTH' },
};

const COPY_TEXT = [
  'Access to 150+ Academy training courses',
  'Advice from industry leaders and top coaches',
  'Weekly curated digital events',
  'Daily inspiring reads',
  'Exclusive networking with smart minded women',
  'Bespoke matching with other members',
  'Access to curated groups',
  'Tailored learning resources',
  'Mentor Matching'
];

const IDS = [
  'DIGITAL',
  'APPSTORE_DIGITAL_MONTHLY',
  'APPSTORE_DIGITAL_YEARLY',
  'APPSTORE_DIGITAL_QUARTERLY',
];


/**
 *
 *
 *
 *  Resources:
 *  - https://app.revenuecat.com/overview
 *  - https://docs.revenuecat.com/docs/ios-products
 */
export default function Subscribe(props) {

  const nav = Navi.useNavigation();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ currSel, setCurrSel ] = React.useState('HIGH');
  const onTerms = () => RN.Linking.openURL(LINK_TERMS);
  React.useEffect(() => { onInit(); }, []);

  return (
    <S.Container>
      <S.BasicHeader {...props} name={'Subscribe'} />
      <S.InnerContainer>
        <T.H3 style={{textAlign: 'center'}}>
          Join AllBright Digital today
        </T.H3>
        {COPY_TEXT.map(getCopyLine)}
        <S.RowOptions>
          <S.HighValue onPress={() => setCurrSel('HIGH')} isSel={currSel === 'HIGH'}>
            <S.HighValueTitle isSel={currSel === 'HIGH'}>
              <T.CM colour={currSel === 'HIGH' ? '#FFF' : '#414143'}>Best Value</T.CM>
            </S.HighValueTitle>
            <S.HighValueInner>
              <T.CM>12 months</T.CM>
              <U.Space height={5} />
              <T.H3>{PRICE.H.a}</T.H3>
              <U.Space height={5} />
              <T.CM>{PRICE.H.b}</T.CM>
            </S.HighValueInner>
          </S.HighValue>
          <U.Space width={10} />
          <S.LowValue onPress={() => setCurrSel('LOW')} isSel={currSel === 'LOW'}>
            <T.CM>3 months</T.CM>
            <U.Space height={5} />
            <T.H3>{PRICE.L.a}</T.H3>
            <U.Space height={5} />
            <T.CM>{PRICE.L.b}</T.CM>
          </S.LowValue>
        </S.RowOptions>
        <T.CS onPress={onTerms} style={{textAlign: 'center'}}>
          Terms & Conditions
        </T.CS>
        <S.Button isLoading={isLoading} onPress={onTrySubscribe}>
          Subscribe
        </S.Button>
      </S.InnerContainer>
    </S.Container>
  );


  function getCopyLine(text, idx) {

    return (
      <S.RowContainer key={idx}>
        <S.Tick />
        <T.CM>{text}</T.CM>
      </S.RowContainer>
    );
  }

  /**
   *
   *

    @getPurchaserInfo() --> {
      "allPurchasedProductIdentifiers": [],
      "firstSeen": "2021-04-30T14:01:45Z",
      "originalAppUserId": "BBBB",
      "allExpirationDates": {},
      "originalApplicationVersion": null,
      "activeSubscriptions": [],
      "allExpirationDatesMillis": {},
      "requestDateMillis": 1619791305000,
      "originalPurchaseDateMillis": null,
      "latestExpirationDate": null,
      "allPurchaseDates": {},
      "managementURL": null,
      "nonSubscriptionTransactions": [],
      "originalPurchaseDate": null,
      "latestExpirationDateMillis": null,
      "entitlements": { "active": {}, "all": {} },
      "requestDate": "2021-04-30T14:01:45Z",
      "firstSeenMillis": 1619791305000,
      "allPurchaseDatesMillis": {}
    }

    {
      "all": {
        "DIGITAL": {
          "serverDescription": "Digital Membership",
          "identifier": "DIGITAL",
          "annual": @Offering,
          "threeMonth": @Offering,
          "monthly": @Offering,
        }
      },
      "current": {}
    }

    @Offering --> {
      "identifier": "$rc_annual",
      "packageType": "ANNUAL",
      "offeringIdentifier": "DIGITAL",
      "product": @Product
    }

    @Product --> {
      "description": "AllBright Digital Membership (1 Year)",
      "intro_price_period_unit": "WEEK",
      "intro_price": 0,
      "currency_code": "GBP",
      "price": 99.98999786376953,
      "title": "AllBright Digital (1 Year)",
      "intro_price_period": "P2W",
      "price_string": "£99.99",
      "intro_price_cycles": 1,
      "identifier": "APPSTORE_DIGITAL_YEARLY",
      "intro_price_period_number_of_units": 2,
      "intro_price_string": "£0.00",
      "discounts": [],
      "introPrice": {
        "cycles": 1,
        "periodNumberOfUnits": 2,
        "priceString": "£0.00",
        "periodUnit": "WEEK",
        "period": "P2W",
        "price": 0,
      }
    }

   *
   */
  async function onInit() {

    Purchases.setDebugLogsEnabled(true);
    const revId = userState?.pg ? `production-${userState?.pg}` : userState?.id;
    await Purchases.setup(config.CAT_PUBLIC_KEY, revId);
    const offerings = await Purchases.getOfferings();
    const products = await Purchases.getProducts(IDS, PURCHASE_TYPE.SUBS);
    const currInfo = await Purchases.getPurchaserInfo();

    // console.log(`Object.keys(Purchases)`, JSON.stringify(Object.keys(Purchases), null, 2));
    // console.log(`setup`, JSON.stringify(setup, null, 2));
    // console.log(`Object.keys(offerings)`, JSON.stringify(Object.keys(offerings), null, 2));
    // console.log(`offerings`, JSON.stringify(offerings, null, 2));
    // console.log(`products`, JSON.stringify(products, null, 2));
    // console.log(`currInfo`, JSON.stringify(currInfo, null, 2));

    // console.log(`offerings.all`, JSON.stringify(offerings.all, null, 2));
    // console.log(`offerings.current.threeMonth`, JSON.stringify(Object.keys(offerings.current.threeMonth, null, 2)));
    // console.log(`offerings.current.threeMonth`, JSON.stringify(offerings.current.threeMonth, null, 2));
  }

  /**
   *

    {
      "productIdentifier": "APPSTORE_DIGITAL_QUARTERLY",
      "purchaserInfo": {
        "allPurchaseDatesMillis": {
          "APPSTORE_DIGITAL_QUARTERLY": 1619789314000
        },
        "firstSeenMillis": 1619776870000,
        "requestDate": "2021-04-30T13:28:44Z",
        "entitlements": {
          "all": {},
          "active": {}
        },
        "latestExpirationDateMillis": 1619789554000,
        "originalPurchaseDate": "2013-08-01T07:00:00Z",
        "nonSubscriptionTransactions": [],
        "managementURL": "itms-apps://apps.apple.com/account/subscriptions",
        "allPurchaseDates": {
          "APPSTORE_DIGITAL_QUARTERLY": "2021-04-30T13:28:34Z"
        },
        "latestExpirationDate": "2021-04-30T13:32:34Z",
        "originalPurchaseDateMillis": 1375340400000,
        "requestDateMillis": 1619789324000,
        "allExpirationDatesMillis": {
          "APPSTORE_DIGITAL_QUARTERLY": 1619789554000
        },
        "activeSubscriptions": [
          "APPSTORE_DIGITAL_QUARTERLY"
        ],
        "originalApplicationVersion": "1.0",
        "allExpirationDates": {
          "APPSTORE_DIGITAL_QUARTERLY": "2021-04-30T13:32:34Z"
        },
        "originalAppUserId": "AAAA",
        "firstSeen": "2021-04-30T10:01:10Z",
        "allPurchasedProductIdentifiers": [
          "APPSTORE_DIGITAL_QUARTERLY"
        ]
      }
    }

   *
   */
  async function onTrySubscribe() {

    const optsPayLow = { identifier: '$rc_three_month', offeringIdentifier: 'DIGITAL' };
    const optsPayHigh = { identifier: '$rc_annual', offeringIdentifier: 'DIGITAL' };
    const optsPay = currSel === 'HIGH' ? optsPayHigh : optsPayLow;


    try {
      setIsLoading(true);
      await u.pause(1000);
      const resPurchase = await Purchases.purchasePackage(optsPay, null, PURCHASE_TYPE.SUBS);
      const nextState = await f.patch('users', userState.id, {isPaid: true});
      setUserState(nextState);

      await analytics().logEvent('User', {
        action: 'Click Subscribe',
        label: 'Digital Subscription',
        length: 'Payment Terms: ' + currSel,
      });

      setIsLoading(false);

      Alert.alert('Success', 'You have upgraded successfully', [{text: 'OK', onPress: async () => {
        const signUpType = await AsyncStorage.getItem(c.SIGNUP_TYPE);
        if (signUpType === 'DIGITAL_PLUS') {
          setIsBoarding(true);
          await AsyncStorage.removeItem(c.SIGNUP_TYPE);
        } else {
          nav.pop();
          nav.goBack();
         }
      }}]);

    } catch (error) {
      console.log('ERR:', Object.keys(error));
      Sentry.captureException(error);
      return onError();
    }
  }


  function onError() {
    const msg = 'There was an error while processing your payment. Try again or contact us.';
    Alert.alert('Sorry', msg, [{text: 'OK', onPress: async () => {
      const signUpType = await AsyncStorage.getItem(c.SIGNUP_TYPE);
      if (signUpType === 'DIGITAL_PLUS') {
        setIsBoarding(true);
        await AsyncStorage.removeItem(c.SIGNUP_TYPE);
      } else {
        nav.pop();
      }

    }}]);
    setIsLoading(false);
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.BasicHeader = styled(BasicHeader).attrs(p => ({
  noBorder: true,
}))`
  background: ${p => p.theme.bg.base};
`;

S.InnerContainer = styled.View`
  flex: 1;
  padding-horizontal: ${NOTCH ? 25 : 15}px;
  padding-bottom: ${NOTCH ? 40 : 20}px;
  margin-top: ${NOTCH ? 20 : 10}px;
`;

S.Tick = styled(I.Tick)`
  margin-right: 17px;
`;

S.RowContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  margin-top: ${NOTCH ? 20 : 10}px;
`;

S.RowOptions = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-around;
  margin-top: auto;
  margin-bottom: 20px;
`;

S.HighValue = styled.TouchableOpacity`
  flex: 1;
  border-radius: 4px;
  border: 2px solid ${p => p.isSel ? p.theme.colours.teal : p.theme.bg.overlay};
  background: ${p => p.theme.bg.card};
`;

S.HighValueTitle = styled.View`
  height: 20px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.isSel ? p.theme.colours.teal : p.theme.bg.overlay};
`;

S.HighValueInner = styled.View`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 10px 0px;
`;

S.LowValue = styled.TouchableOpacity`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 10px 0px;
  border: 2px solid ${p => p.isSel ? p.theme.colours.teal : p.theme.bg.overlay};
  background: ${p => p.theme.bg.card};
  border-radius: 4px;
`;

S.Button = styled(Button)`
  margin-top: auto;
`;
