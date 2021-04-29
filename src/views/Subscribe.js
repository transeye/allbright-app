import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Alert } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases, { PURCHASE_TYPE } from 'react-native-purchases';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import * as u from '../utils';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const LINK_TERMS = `${config.BASE_PATH}/terms-conditions`;


/**
 *
 *
 *
 */
const PRICE = {
  H: { a: '£99.99', b:  '£8.33/MONTH' },
  L: { a: '£39.99', b: '£13.33/MONTH' },
};


/**
 *
 *
 *
 */
const COPY_TEXT = [
  'Access to 150+ Academy training courses',
  'Advice from industry leaders and top coaches',
  'Weekly curated digital events',
  'Daily inspiring reads',
  'Exclusive networking with smart minded women',
  'Bespoke matching with other members',
  'Access to curated groups',
  'Tailored learning resources',
];


/**
 *
 *
 *
 */
export default function Subscribe(props) {

  const nav = Navi.useNavigation();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ currSel, setCurrSel ] = React.useState('HIGH');
  const onTerms = () => RN.Linking.openURL(LINK_TERMS);
  React.useEffect(() => { onInit(); }, []);

  return (
    <S.Container>
      <S.BasicHeader {...props} name={'Subscribe'} />
      <S.InnerContainer>
        <T.H2 style={{textAlign: 'center'}}>
          Join AllBright Digital today
        </T.H2>
        {COPY_TEXT.map(getCopyLine)}
        <S.RowOptions>
          <S.HighValue onPress={() => setCurrSel('HIGH')} isSel={currSel === 'HIGH'}>
            <S.HighValueTitle isSel={currSel === 'HIGH'}>
              <T.C>BEST VALUE</T.C>
            </S.HighValueTitle>
            <S.HighValueInner>
              <T.C>12 MONTHS</T.C>
              <U.Space height={5} />
              <T.H2>{PRICE.H.a}</T.H2>
              <U.Space height={5} />
              <T.C>{PRICE.H.b}</T.C>
            </S.HighValueInner>
          </S.HighValue>
          <U.Space width={10} />
          <S.LowValue onPress={() => setCurrSel('LOW')} isSel={currSel === 'LOW'}>
            <T.C>3 MONTHS</T.C>
            <U.Space height={5} />
            <T.H2>{PRICE.L.a}</T.H2>
            <U.Space height={5} />
            <T.C>{PRICE.L.b}</T.C>
          </S.LowValue>
        </S.RowOptions>
        <T.CS onPress={onTerms} style={{textAlign: 'center'}}>
          Terms & Conditions
        </T.CS>
        <S.Button isLoading={isLoading} onPress={onTrySubscribe}>
          TRY FREE THEN SUBSCRIBE
        </S.Button>
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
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
   *
   */
  function onInit() {

    const STR = JSON.stringify(Object.keys(Purchases), null, 2);
    console.log(`Object.keys(Purchases)`, STR);
  }

  /**
   *
   *
   *
   */
  async function onTrySubscribe() {

    setIsLoading(true);
    const nextState = await f.patch('users', userState.id, {isPaid: true});
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(nextState));
    setUserState(nextState);
    await u.pause(1500);
    setIsLoading(false);

    Alert.alert('Success', 'You have upgraded successfully', [{
      text: 'OK', onPress: () => nav.pop()
    }]);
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

S.BasicHeader = styled(BasicHeader).attrs(p => ({
  noBorder: true,
}))`
  background: ${p => p.theme.bg.zero};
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
  border: 2px solid ${p => p.isSel ? 'rgb(6, 189, 182)' : p.theme.bg.due};
  background: ${p => p.theme.bg.primo};
`;

S.HighValueTitle = styled.View`
  height: 20px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.isSel ? 'rgb(6, 189, 182)' : p.theme.bg.due};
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
  border: 2px solid ${p => p.isSel ? 'rgb(6, 189, 182)' : p.theme.bg.due};
  background: ${p => p.theme.bg.primo};
  border-radius: 4px;
`;

S.Button = styled(Button)`
  margin-top: auto;
`;
