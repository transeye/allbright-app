import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Dimensions, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';

import config from '../../config';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Imgs from '../assets/example/_index.js';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const WIDTH = Dimensions.get('window').width;


/**
 *
 *
 *
 */
export default function SisterMatching(props) {

  const nav = Navi.useNavigation();
  const [ sisters, setSisters ] = React.useState();
  React.useEffect(() => { getRandom(); }, []);

  return (
    <S.ScrollView>
      <S.HeaderContainer>
        <S.BackWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'white'} />
        </S.BackWrapper>
        <FastImage style={SS.img} source={Imgs.EH} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.CL>
          Your new business partner, mentor or industry ally could be
          here. Make sure your profile is up to date so we can match
          you with members of our global sisterhood.
        </T.CL>
        <U.Space height={10} />
        <S.Button onPress={() => nav.navigate('ProfileEdit')}>
          UPDATE YOUR PROFILE
          <U.Space width={5} />
          <I.UserProfile />
        </S.Button>
        <U.Space height={20} />
        <S.Line height={2} />
      </S.InnerContainer>
      <S.SubHeaderContainer>
        <T.H4>Members near you</T.H4>
        <T.CM opacity={0.7}>Members around your area</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(0, 10).map(getSister)}
      </S.SideScroll>
      <S.SubHeaderContainer>
        <T.H4>Develop my business toolkit</T.H4>
        <T.CM opacity={0.7}>Members that share this goal with you</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(10, 20).map(getSister)}
      </S.SideScroll>
      <S.SubHeaderContainer>
        <T.H4>Explore opportunities to pivot</T.H4>
        <T.CM opacity={0.7}>Members that share this goal with you</T.CM>
      </S.SubHeaderContainer>
      <S.SideScroll>
        {sisters?.slice(20, 30).map(getSister)}
      </S.SideScroll>
      <S.BottomContainer>
        <T.H4>Looking for more suggestions?</T.H4>
        <T.CM opacity={0.7} textAlign={'center'}>
          Try adding your job industry or you job
          title to your profile.
        </T.CM>
      </S.BottomContainer>
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function getRandom() {

    const maybeSisters = await AsyncStorage.getItem(c.CACHE_SISTER);
    if (maybeSisters) return setSisters(JSON.parse(maybeSisters));
    const PATH_URL = `${config.BASE_ANALYTICS}/topUsers`;
    const data = await (await fetch(PATH_URL)).json();
    setSisters(data);
    await AsyncStorage.setItem(c.CACHE_SISTER, JSON.stringify(data));
  }

  /**
   *
   *
   *
   */
  function getSister(elm) {

    return (
      <SM.Container onPress={() => nav.navigate('Profile', elm)} key={elm.id}>
        <ImageInitials size={'pxl'} {...elm} />
        <U.Space height={10} />
        <T.H4 textAlign={'center'}>
          {elm.displayName ?? elm.name}
        </T.H4>
        <T.C opacity={0.7} textAlign={'center'} numberOfLines={3}>
          {getSomeJob(elm)}
        </T.C>
        <U.Space height={25} />
        <SM.Button>
          CONNECT
          <U.Space width={5} />
          <II.Profile />
        </SM.Button>
      </SM.Container>
    );
  }

  /**
   *
   *
   *
   */
  function getSomeJob(elm) {

    const ini = (elm.jobTitle ?? elm.jobLevel).trim();
    const end = (elm.jobIndustry ?? elm.jobCompany).trim();
    return [ini, end].join(' · ');
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: {
    width: NOTCH ? WIDTH + 100 : WIDTH,
    height: NOTCH ? 250 : 185
  },
});


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false
}))`

`;

S.HeaderContainer = styled.View`
  position: relative;
`;

S.BackWrapper = styled.TouchableOpacity`
  z-index: 1;
  position: absolute;
  top: ${NOTCH ? 45 : 20}px;
  left: 15px;
  width: 50px;
  height: 50px;
`;

S.Button = styled(Button).attrs(p => ({
  isTertiary: true,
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
  background: ${p => p.theme.bg.due};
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
  }]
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


/**
 *
 *
 *
 */
const II = {};

II.Profile = styled(I.Profile).attrs(p => ({
  fill: 'white',
}))`
  margin-bottom: -3px;
`;


/**
 *
 *
 *
 */
const SM = {};

SM.Container = styled.TouchableOpacity`
  width: 200px;
  padding: 20px 10px 10px 10px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  margin-right: 10px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.due};
  border-width: 0.5px;
`;

SM.Button = styled(Button)`
  margin-top: auto;
  height: 35px;
  width: 155px;
`;
