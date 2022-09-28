import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Dimensions, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import DeviceInfo from 'react-native-device-info';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import SisterBanner from '../components/SisterBanner';
import * as Cards from '../components/Cards';



const NOTCH = DeviceInfo.hasNotch();
const WIDTH = Dimensions.get('window').width;



export default function SisterMatching(props) {

  const nav = Navi.useNavigation();
  const { contents: connIds } = Recoil.useRecoilValueLoadable(Atoms.connIds);
  const [ sisters, setSisters ] = React.useState();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  React.useEffect(() => { getRecommended(); }, [connIds]);

  if (!userState.isPaid) return <SisterBanner/>

  return (
    <S.ScrollView>
      <S.InnerContainer>
        <T.CL opacity={0.5}>
          Your new business partner, mentor or industry ally could be
          here. Make sure your profile is up to date so we can match
          you with members of our global sisterhood.
        </T.CL>
        <U.Space height={10} />
        <S.Button onPress={() => nav.navigate('Profile.Edit')}>
          UPDATE YOUR PROFILE
          <U.Space width={5} />
          <I.UserProfile />
        </S.Button>
        <U.Space height={20} />
        <S.Line height={2} />
      </S.InnerContainer>
      <S.SubHeaderContainer>
        <T.H5>Members near you</T.H5>
        <T.CM opacity={0.7}>Members around your area</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(0, 10).map(getSister)}
      </S.SideScroll>
      <S.SubHeaderContainer>
        <T.H5>Develop my business toolkit</T.H5>
        <T.CM opacity={0.7}>Members that share this goal with you</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(10, 20).map(getSister)}
      </S.SideScroll>
      <S.SubHeaderContainer>
        <T.H5>Explore opportunities to pivot</T.H5>
        <T.CM opacity={0.7}>Members that share this goal with you</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(20, 30).map(getSister)}
      </S.SideScroll>
      <S.BottomContainer>
        <T.H5>Looking for more suggestions?</T.H5>
        <T.CM opacity={0.7} textAlign={'center'}>
          Try adding your job industry or you job
          title to your profile.
        </T.CM>
      </S.BottomContainer>
    </S.ScrollView>
  );


  async function getRecommended() {

    const maybeSisters = await AsyncStorage.getItem(c.CACHE_SISTER);
    if (maybeSisters) return setSisters(JSON.parse(maybeSisters).filter(byAlreadyInConns));
    try {
      const data = await (await fetch(`${config.BASE_PATH}/api/users.get-recommended`, { headers: { authorization: `Bearer ${await f.getAccessToken()}` } })).json();
      setSisters(data.filter(byAlreadyInConns));
      await AsyncStorage.setItem(c.CACHE_SISTER, JSON.stringify(data));
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }


  function byAlreadyInConns(elm) { return !connIds[elm.id]; }


  function getSister(elm) {
    const subProps = { key: elm.id, ...elm };
    return (<Cards.Sister {...subProps} />);
  }
}



const SS = StyleSheet.create({
  img: {
    width: NOTCH ? WIDTH + 100 : WIDTH,
    height: NOTCH ? 250 : 185,
  },
});



const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.HeaderContainer = styled.View`
  position: relative;
`;

S.Button = styled(Button).attrs(p => ({
  isSecondary: true,
}))`
  width: 220px;
`;

S.InnerContainer = styled.View`
  padding: 10px 15px;
`;

S.SubHeaderContainer = styled.View`
  padding: 0px 15px;
  margin-bottom: 15px;
`;

S.Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.overlay};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
`;

S.SideScroll = styled.ScrollView.attrs(p => ({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: [{
    minHeight: 300,
    paddingLeft: 15,
    paddingRight: 5,
  }],
}))`
  margin-bottom: 20px;
`;

S.BottomContainer = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0px 15px;
  margin-top: 10px;
  margin-bottom: ${NOTCH ? 60 : 30}px;
`;



const II = {};

II.Profile = styled(I.Profile).attrs(p => ({
  fill: 'white',
}))`
  margin-bottom: -3px;
`;



const SM = {};

SM.Container = styled.TouchableOpacity`
  width: 200px;
  padding: 20px 10px 10px 10px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
  margin-right: 10px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.overlay};
  border-width: 0.5px;
`;

SM.Button = styled(Button)`
  margin-top: auto;
  height: 35px;
  width: 155px;
`;
