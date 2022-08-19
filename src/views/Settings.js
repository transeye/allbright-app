import React from 'react';
import * as Recoil from 'recoil';
import RN, { Share } from 'react-native';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import analytics from '@react-native-firebase/analytics';
import * as Notifications from 'expo-notifications';
import * as Sentry from '@sentry/react-native';
import * as R from 'ramda';

import config from '../../config';
import * as A from '../atoms';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import ImageInitials from '../components/ImageInitials';

const NOTCH = DeviceInfo.hasNotch();
const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;
const LINK_POLICY = `${config.BASE_PATH}/privacy`;
const LINK_TERMS = `${config.BASE_PATH}/terms-conditions`;

export default function Settings(props) {

  const nav = Navi.useNavigation();
  const [ currUser, setCurrUser ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const setConnIds = Recoil.useSetRecoilState(A.connIds);
  const imgSize = NOTCH ? 'tx' : 'px';
  const opts = getOptions();

  return (
    <S.Container>
      <S.Header>
        <S.IconWrapper bg={'transparent'} onPress={() => nav.goBack()}>
          <I.ShortArrow />
        </S.IconWrapper>
      </S.Header>
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <S.ImageWrapper>
          <ImageInitials size={imgSize} isMe={true} />
          <U.Space height={20} />
          <T.H2>{currUser.name}</T.H2>
        </S.ImageWrapper>
        {opts.map(getOption)}
        <S.InnerBottom>
          <S.Row>
            <T.Link onPress={() => RN.Linking.openURL(LINK_TERMS)}>{"Terms & Conditions"}</T.Link>
            <U.Space width={5} />
            <T.CS>{"·"}</T.CS>
            <U.Space width={5} />
            <T.Link onPress={() => RN.Linking.openURL(LINK_POLICY)}>{"Privacy Policy"}</T.Link>
          </S.Row>
          <U.Space height={5} />
          <T.XS>App version: [{APP_NUM}]</T.XS>
        </S.InnerBottom>
      </S.ScrollView>
    </S.Container>
  );


  function getOption(elm) {

    return (
      <S.Option key={elm.name} onPress={elm.onPress}>
        <T.C>{elm.name}</T.C>
        <I.ShortArrow transform={[{rotate: '180deg'}]} />
      </S.Option>
    );
  }


  function getOptions() {

    const curr = [
      { name: 'View Profile',       onPress: () => nav.push('Profile', currUser)      },
      { name: 'Account Details',    onPress: () => nav.push('AccountDetails')         },
      { name: 'Membership',         onPress: () => nav.push('Membership')             },
      { name: 'Mentorship',         onPress: () => nav.push('MentorMatchingProfile')  },
      { name: 'Settings',           onPress: () => nav.push('AppSettings')            },
      { name: 'Invite Friends',     onPress: () => { onInviteFriends(); }             },
      { name: 'Contact Us',         onPress: () => nav.push('Contact Us')             },
      { name: 'Log Out',            onPress: () => { onLogout(); }                    },
    ];

    if (__DEV__ || currUser.dev) {curr.unshift({name: 'TEST', onPress: () => nav.push('Test')});}
    return curr;
  }


  async function onLogout() {

  let membership;
  if (currUser?.isClub)  {membership = 'Club';} else if (currUser?.isPaid)  {membership = 'Digital+';} else {membership = 'Registered';}

  const currentDeviceToken = await getCurrentDeviceToken();

  const pushTokens = R.clone(currUser.pushTokens);
  const pushTokenInfo = pushTokens?.find((token) => token.data === currentDeviceToken);

  if (!!pushTokenInfo) {
    const index = pushTokens?.indexOf(pushTokenInfo);
    pushTokens?.splice(index,1);
    try {
      await f.patch('users', currUser.id, {pushTokens});
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  await analytics().logEvent('User', {
    action: 'Log out',
    label: 'Membership: ' + membership,
  });

    await AsyncStorage.clear();

    RN.unstable_batchedUpdates(() => {
      setIsBoarding(false);
      setCurrUser(undefined);
      setConnIds(undefined);
    });

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    if (client._user) {client.disconnect();}
  }


  async function getCurrentDeviceToken() {
    const isEmulator = await DeviceInfo.isEmulator();
    if (isEmulator) {
      return 'testToken';
    }
    const {data} = await Notifications.getDevicePushTokenAsync();
    return data;
  }

  /**
   *  https://reactnative.dev/docs/share
   *
   *
   */
  async function onInviteFriends() {

    const MESSAGE = [
      'AllBright | A global community for women and careers',
      'https://apps.apple.com/app/allbright-digital/id1441926826',
    ].join('\n\n');

    const result = await Share.share({message: MESSAGE});
    if (result.action === Share.dismissedAction) {return console.log('DISMISSED');}
    if (!result.activityType) {return console.log('SHARED UNKNOWN');}
    return console.log('SHARED:', result.activityType);
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
  position: relative;
  padding-top: ${NOTCH ? 30 : 20}px;
`;

S.Header = styled.View`
  zIndex: 1;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: ${NOTCH ? 90 : 60}px;
  padding-top: 55px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.ScrollView = styled.ScrollView`
  padding-top: ${NOTCH ? 40 : 30}px;
`;

S.IconWrapper = styled.TouchableOpacity`
  width: 50px;
  height: 38px;
  border-radius: 20px;
  background: ${props => props.bg ?? 'rgb(243, 233, 226)'};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-left: 5px;
  padding-right: 10px;
`;

S.ImageWrapper = styled.View`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
`;

S.Option = styled.TouchableOpacity`
  height: 50px;
  width: 100%;
  padding: 0px 15px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-bottom-width: 0.5px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.InnerBottom = styled.View`
  width: 100%;
  margin-top: 40px;
  margin-bottom: ${NOTCH ? 0 : 100}px;
  padding-bottom: 100px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

S.Row = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;
