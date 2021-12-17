import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';
import dayjs from 'dayjs';

import config from '../../config';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import Button from './Button';



export default function ConnectButton(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ connIds = {}, setConnIds ] = Recoil.useRecoilState(A.connIds);
  const [ isLoading, setIsLoading ] = React.useState(false);

  if (props.id === config.ALLBRIGHT) return onMessage();
  if (!connIds[props.id]) return onNoConnection();
  const { state, isMe } = connIds[props.id];
  if (state === 'PENDING') return isMe ? onPending() : onAccept();
  if (state === 'ACCEPTED') return onMessage();
  return null;


  function onNoConnection() {

    return (
      <S.Button isLoading={isLoading} onPress={onAskConnect} {...props}>
        <T.C color={'rgb(255, 255, 255)'}>CONNECT</T.C>
        <S.IconWrapper>
          <I.Profile fill={'rgb(255, 255, 255)'} />
        </S.IconWrapper>
      </S.Button>
    );
  }


  async function onAskConnect() {

    const payload = {
      id: u.getRandomStr(28),
      createdAt: dayjs().unix(),
      receiverId: props.id,
      requesterId: userState.id,
      state: 'PENDING',
    };

    setIsLoading(true); await u.pause(1000);
    try {
      await f.create('connections', payload.id, payload);
      const newConn = { isMe: true, state: 'PENDING', id: payload.id };
      const nextConnsIds = { ...connIds, [props.id]: newConn };
      setConnIds(nextConnsIds);

      await analytics().logEvent('Connect', {
        action: 'Request to Connect',
      });

      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function onPending() {

    return (
      <S.Pending {...props}>
        <T.C color={'white'}>REQUESTED</T.C>
      </S.Pending>
    );
  }


  function onAccept() {

    return (
      <S.Button isLoading={isLoading} onPress={onAcceptConnect} {...props}>
        <T.C color={'white'}>ACCEPT</T.C>
      </S.Button>
    );
  }


  async function onAcceptConnect() {

    setIsLoading(true); await u.pause(1000);
    const currConn = {...connIds[props.id], state: 'ACCEPTED'};
    try {
      await f.patch('connections', currConn.id, {state: 'ACCEPTED'});
      const nextConnsIds = { ...connIds, [props.id]: currConn };

      await analytics().logEvent('Connect', {
        action: 'Accept Connection',
      });

      setConnIds(nextConnsIds);
      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function onMessage() {

    return (
      <S.Message isLoading={isLoading} onPress={onGoChatPane} {...props}>
        <T.C>MESSAGE</T.C>
      </S.Message>
    );
  }


  async function onGoChatPane() {

    setIsLoading(true);
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([props.id]),
      })).json();
      await analytics().logEvent('Connect', {
        action: 'Click Message',
        label: 'New Chat Started',
      });
      nav.push('ChatPane', { members: response });
      return setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}



const S = {};

S.Button = styled(Button)`
  height: 35px;
  width: 130px;
`;

S.Pending = styled(S.Button)`
  background: rgb(137, 137, 137);
`;

S.Message = styled(S.Button)`
  background: ${p => p.theme.bg.due};
`;

S.IconWrapper = styled.View`
  margin-left: 5px;
  margin-top: -3px;
`;
