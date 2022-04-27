import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import axios from 'axios';
import { ActivityIndicator, Linking } from 'react-native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';



export default function Membership(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ currPayInfo, setCurrPayInfo ] = React.useState();
  const [ isLoading, setIsLoading ] = React.useState(false);
  React.useEffect(() => { onInit(); }, []);
  const isPaid = !!currPayInfo?.id;
  const isCancel = currPayInfo?.isCancelled;

  return (
    <S.Container>
      <BasicHeader name={'Membership'} />
        {isLoading &&
      <S.Section>
        <ActivityIndicator size={'large'} />
      </S.Section>}
        {!isLoading &&
        <MembershipInfo />}
    </S.Container>
  );

  function MembershipInfo() {
    const onNFT = () => nav.navigate('NFT', {claimMembership: true});

    return <><S.Section>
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
                <T.XS>Membership start date</T.XS>
                <T.CL opacity={1}>
                  {currPayInfo?.start}
                </T.CL>
                <U.Space height={20} />
                <T.XS>Payment plan</T.XS>
                <T.CL opacity={1}>
                  {currPayInfo?.plan}
                </T.CL>
                <U.Space height={20} />
                <T.XS>{isCancel ? 'Membership end date' : 'Next payment date'}</T.XS>
                <T.CL opacity={1}>
                  {currPayInfo?.next}
                </T.CL>
              </React.Fragment>
            )}
            </S.Section>
            {getInnerContent()}
            {!userState?.isNFT && <S.TouchSection onPress={onNFT}>
              <T.C>I own an AllBright NFT!</T.C>
              <I.ShortArrow transform={[{ rotate: '180deg' }]} />
            </S.TouchSection>}
            </>;
  }

  function getInnerContent() {

    const onSubscribe = () => nav.navigate('Subscribe');
    const onAppleManage = () => Linking.openURL('itms-apps://apps.apple.com/account/subscriptions');
    const onCancel = () => nav.navigate('Membership.Cancel');

    if (isCancel) return null;

    if (!currPayInfo?.id) {

      return (
        <S.TouchSection onPress={onSubscribe}>
          <T.C>Join AllBright Plus</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );
    }

    if (currPayInfo.provider === 'ios') {

      return (
        <S.TouchSection onPress={onAppleManage}>
          <T.C>Manage subscription</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );
    }

    if (currPayInfo.provider === 'stripe')
      return (
        <S.TouchSection onPress={onCancel}>
          <T.C>Cancel membership</T.C>
          <I.ShortArrow transform={[{ rotate: '180deg' }]} />
        </S.TouchSection>
      );

  }


  async function onInit() {
    setIsLoading(true);
    try {
      const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
      const {data: membership} = await axios.get(`${config.BASE_PATH}/api/user.get-membership`, {headers});
      setCurrPayInfo(membership);
      setIsLoading(false);
    } catch (err) {
      setCurrPayInfo({id: null, isClub: false});
      Sentry.captureException(err);
    }
  }

}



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
  background: ${p => p.isCancel ? 'rgb(250, 125, 0)' : (p.isPaid ? p.theme.colours.teal : 'rgb(235, 87, 87)')};
`;
