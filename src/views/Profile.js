import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, ActionSheetIOS } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import Example from '../assets/images/41.png';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
export default function Profile(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  React.useEffect(() => { onInit(); }, []);

  return (
    <S.ScrollView>
      <S.Header>
        <S.IconWrapper onPress={onBack}>
          <I.ShortArrow />
        </S.IconWrapper>
        <T.H1C>{u.trimStr(params?.name, 18)}</T.H1C>
      </S.Header>
      <S.InfoContainer>
        <FastImage resizeMode={'cover'} source={Example} style={SS.image} />
        <S.ImageWrapper>
          <ImageInitials size={'tx'} {...params} />
        </S.ImageWrapper>
      </S.InfoContainer>
      <U.Space height={120} />
      <T.H2 style={{textAlign: 'center'}}>
        {params?.name}
      </T.H2>
      <U.Space height={10} />
      <S.ActionContainer>
        <Button isTertiary={true} style={SS.btn}>
          CONNECT
        </Button>
        <U.Space width={10} />
        <Button onPress={onMessage} style={SS.btn}>
          MESSAGE
        </Button>
        <U.Space width={10} />
        <Button isTertiary={true} onPress={onOptions} style={SS.sml}>
          <I.ThreeDots />
        </Button>
      </S.ActionContainer>
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeConnIds = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_IDS);
    console.log(`maybeConnIds`, maybeConnIds);
  }

  /**
   *
   *
   *
   */
  function onConnect() {}

  /**
   *
   *
   *
   */
  function onBack() {
    props.navigation.goBack();
  }

  /**
   *
   *
   *
   */
  function onMessage() {
    nav.navigate('ChatPane', {users: [params]});
  }

  /**
   *
   *
   *
   */
  function onOptions() {

    const otps = {
      options: [ 'Cancel', 'Report' ],
      cancelButtonIndex: 0,
      destructiveButtonIndex: 1,
    };

    ActionSheetIOS.showActionSheetWithOptions(otps, idx => {
      if (idx === 0) return;
      nav.navigate('Report', {profile: params});
    });
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10
  },
  btn: {
    flex: 1
  },
  sml: {
    width: 50
  }
});


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: [{paddingHorizontal: 15}]
}))`
  margin-top: ${NOTCH ? 40 : 20}px;
`;

S.Header = styled.View`
  height: 60px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;


S.InfoContainer = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  background: rgb(0, 200, 0);
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

S.ImageWrapper = styled.View`
  position: absolute;
  bottom: -100px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: ${p => p.theme.bg.zero};
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
`;

S.ActionContainer = styled.View`
  display: flex;
  flex-direction: row;
`;
