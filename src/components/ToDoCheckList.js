import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Notifications from 'expo-notifications';
import { StreamChat } from 'stream-chat';

import config from '../../config';
import * as f from '../utils/firebase';
import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import SubMode from './SubMode';
import * as Atoms from '../atoms';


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
const SECTIONS = [
  {
    title: 'Create your account',
    tick: 'create'
  },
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
  }
];


/**
 *
 *
 *
 */
export default function ToDoCheckList(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isOpen, setIsOpen ] = React.useState(false);

  return (
    <React.Fragment>
      {isOpen && (
        <Modal transparent={true} animationType={'slide'}>
          <S.SuperContainer>
            <S.InnerContainer>
              <S.CloseWrapper onPress={() => setIsOpen(false)}>
                <I.Cross fill={'#414143'} />
              </S.CloseWrapper>
              <U.Space height={NOTCH ? 60 : 30} />
              <T.H1B color={'white'}>
                To do list:
              </T.H1B>
              <U.Space height={NOTCH ? 20 : 10} />
              {SECTIONS.map((elm, idx) => (
                <S.SectionContainer key={idx} onPress={onPressType(elm.tick)}>
                  <U.Column>
                    <T.H4 color={'white'}>{elm.title}</T.H4>
                    {elm.sub && <T.CL color={'white'} opacity={0.7}>{elm.sub}</T.CL>}
                  </U.Column>
                  <S.TickWrapper />
                </S.SectionContainer>
              ))}
            </S.InnerContainer>
          </S.SuperContainer>
        </Modal>
      )}
      <S.Container onPress={() => setIsOpen(true)}>
        <T.H4 color={'white'}>
          Your AllBright to do list
        </T.H4>
        <T.CS color={'white'}>
          1/4 Complete
        </T.CS>
      </S.Container>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function onPressType(currTick) {

    return () => {

      if (currTick === 'notifications') return onNotifications();
    };
  }

  /**
   *
   *
   *
   */
  async function onNotifications() {

    const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
    const resAction = await Notifications.requestPermissionsAsync(opts);
    if (resAction.granted) return onPushToken();
    return onShowDenyMessage();

    /**
     *
     *
     *
     */
    async function onPushToken() {

      const { data, type } = await Notifications.getDevicePushTokenAsync();

      const updateUser = {
        update: { name: 'projects/allbright-496e8/databases/(default)/documents/users/' + userState.id },
        updateMask: { fieldPaths: [] },
        currentDocument: { exists: true },
        updateTransforms: [{
          fieldPath: 'pushTokens',
          appendMissingElements: {
            values: [{
              mapValue: {
                fields: {
                  data: { stringValue: data },
                  type: { stringValue: type },
                }
              }
            }]
          }
        }]
      };

      const client = StreamChat.getInstance(config.STREAM_PUBLIC);
      await client.addDevice(data, 'apn', userState.id);
      await f.commit([updateUser]);
    }
  }

  /**
   *
   *
   *
   */
  function onShowDenyMessage() {

  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  flex: 1;
  padding: 15px 10px;
  background: rgb(6, 189, 182);
  border-radius: 8px;
  margin: 0px 15px;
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
  background: rgb(6, 189, 182);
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
`;
