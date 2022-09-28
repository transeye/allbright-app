import React from 'react';
import RN from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Notifications from 'expo-notifications';
import * as Navi from '@react-navigation/native';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as u from '../utils';
import * as H from '../utils/hooks';
import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import * as A from '../atoms';
import * as theme from './Theme';
import confirmDeviceToken from '../utils/confirmDeviceToken';

const NOTCH = DeviceInfo.hasNotch();

const SECTIONS = [
  {
    title: 'Enable Notifications',
    sub: 'Get alerted when you receive a new message, connection request, when events are about to start and more.',
    tick: 'notifications',
  },
  {
    title: 'Connect with other AllBright Members',
    sub: 'Reach out to another member with a connection request via their profile.',
    tick: 'connect',
  },
  {
    title: 'Add additional profile information',
    sub: 'Fill out your profile to see tailored content and help us find you new connections.',
    tick: 'profile',
  },
  {
    title: 'Start an Academy Course',
    sub: 'Be at the top of your game with our extensive range of world-class courses.',
    tick: 'academy',
  },
];

const PROFILE_KEYS = [
  'bio',
  'jobTitle',
  'jobLevel',
  'jobCompany',
  'jobIndustry',
  'talkToMeAbout',
  'instagram',
  'website',
  'linkedin',
];

export default function ToDoCheckList() {

  const nav = Navi.useNavigation();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const appState = H.useAppState();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const [ isOpen, setIsOpen ] = React.useState(false);
  const [ notificationStatus, setNotificationStatus ] = React.useState();
  const dones = React.useMemo(onCheckDone, [userState, connIds, notificationStatus]);
  const isNotComplete = (dones.length < 4);

  React.useEffect(() => {
    getNotificationStatus();
  }, [appState]);

  return (
    <React.Fragment>
      {isOpen && (
        <Modal transparent={true} animationType={'slide'}>
          <S.SuperContainer>
            <S.InnerContainer>
              <S.CloseWrapper onPress={() => setIsOpen(false)}>
                <I.Cross fill={theme.colours.charcoal} />
              </S.CloseWrapper>
              <U.Space height={NOTCH ? 60 : 30} />
              <T.H2 colour={'white'}>
                To do list:
              </T.H2>
              <U.Space height={NOTCH ? 20 : 10} />
              {SECTIONS.map(getSection)}
            </S.InnerContainer>
          </S.SuperContainer>
        </Modal>
      )}
      {isNotComplete && (
        <S.Container onPress={() => setIsOpen(true)}>
          <T.H5 colour={'white'}>
            Your AllBright to do list
          </T.H5>
          <T.CS colour={'white'}>
            {dones.length}/4 Complete
          </T.CS>
        </S.Container>
      )}
    </React.Fragment>
  );


  function getSection(elm, idx) {

    const isDone = dones.includes(elm.tick);

    return (
      <S.SectionContainer key={idx} onPress={onPressType(elm.tick)}>
        <U.Column>
          <T.H5 colour={'white'}>{elm.title}</T.H5>
          {elm.sub && <T.CL colour={'white'} opacity={0.9}>{elm.sub}</T.CL>}
        </U.Column>
        <S.TickWrapper isDone={isDone}>
          {isDone && <I.Tick colour={theme.colours.turquoise} />}
        </S.TickWrapper>
      </S.SectionContainer>
    );
  }


   function onCheckDone() {
    const currDones = [];
    if (notificationStatus === 'AUTHORIZED') {currDones.push('notifications');}
    if (!R.isEmpty(connIds)) {currDones.push('connect');}
    if (Object.keys(userState).some(k => PROFILE_KEYS.includes(k))) {currDones.push('profile');}
    if (userState?.todos?.watch) {currDones.push('academy');}
    return currDones;
  }

  async function getNotificationStatus(){
    const currentPermissions = await Notifications.getPermissionsAsync();
    setNotificationStatus(Notifications.IosAuthorizationStatus[currentPermissions.ios.status]);
    if ( notificationStatus === 'AUTHORIZED') {
      const nextUserState = await confirmDeviceToken(userState);
      setUserState(nextUserState);
    }
  }


  function onPressType(currTick) {

    return () => {
      if (currTick === 'notifications') {return onNotifications();}
      if (currTick === 'connect') {return onGoConnect();}
      if (currTick === 'profile') {return onProfile();}
      if (currTick === 'academy') {return onGoAcademy();}
    };
  }


  async function onGoConnect() {

    setIsOpen(false);
    await u.pause(500);
    nav.navigate('Connect');
  }


  async function onProfile() {

    setIsOpen(false);
    await u.pause(500);
    nav.navigate('Profile.Edit');
  }


  async function onGoAcademy() {

    setIsOpen(false);
    await u.pause(500);
    nav.navigate('Academy');
  }


  async function onNotifications() {
    try {
      if (notificationStatus === 'NOT_DETERMINED') {
        const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
        const resAction = await Notifications.requestPermissionsAsync(opts);
        if (resAction.granted) {
          const nextUserState = await confirmDeviceToken(userState);
          setUserState(nextUserState);
        }
      } else {RN.Linking.openURL(`App-Prefs:NOTIFICATIONS_ID&path=${config.BUNDLE_ID}`);}

    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }
}



const S = {};

S.Container = styled.TouchableOpacity`
  flex: 1;
  flex-grow: 0;
  padding: 10px 10px;
  background: ${p => p.theme.colours.teal};
  border-radius: 8px;
  margin: 0px 15px;
  margin-top: 15px;
`;


S.SuperContainer = styled.View`
  flex: 1;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
`;

S.InnerContainer = styled.View`
  margin-top: ${NOTCH ? 80 : 50}px;
  flex: 1;
  position: relative;
  background: ${p => p.theme.colours.teal};
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  padding: 0px 15px;
`;

S.CloseWrapper = styled.TouchableOpacity`
  z-index: 1;
  position: absolute;
  width: 35px;
  height: 35px;
  border-radius: 20px;
  background: rgb(243, 233, 226);
  top: 20px;
  right: 15px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.SectionContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.1);
  width: 100%;
  padding: ${NOTCH ? 20 : 10}px 12px;
  border-radius: 8px;
  margin-bottom: 10px;
`;

S.TickWrapper = styled.TouchableOpacity`
  background: ${p => p.isDone ? 'rgb(40, 83, 107)' : 'transparent'};
  border: 2px solid rgb(255, 255, 255);
  width: 30px;
  height: 30px;
  border-radius: 20px;
  margin-left: 12px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;
