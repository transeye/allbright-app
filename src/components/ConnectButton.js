import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';
import dayjs from 'dayjs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as I from './Icons';
import * as T from './Typography';
import Button, { TinyButton } from '../components/Button';


export default function ConnectButton(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ connIds = {}, setConnIds ] = Recoil.useRecoilState(A.connIds);
  const [ isLoading, setIsLoading ] = React.useState(false);

  if (props.id === config.ALLBRIGHT) {return renderMessage();}
  if (!connIds[props.id]) {return renderConnect();}

  const { state, substate, isMe } = connIds[props.id];

  if (state === 'CANCELLED' || state === 'PENDING' && substate === 'IGNORED' || state === 'REMOVED') {return renderConnect(); }
  if (state === 'PENDING') {return isMe ? renderRequested() : renderPending();}
  if (state === 'ACCEPTED') {return renderMessage();}
  return null;


  function renderConnect() {

    if (props.isOnList) {
      return <TinyButton isLoading={isLoading} onPress={onAskConnect}><I.Profile /></TinyButton>;
    }

    return (
      <S.Button isLoading={isLoading} onPress={onAskConnect} {...props}>
        <T.CM colour={'rgb(255, 255, 255)'}>{state === 'REMOVED' ? 'Reconnect' : 'Connect'}</T.CM>
        <S.IconWrapper>
          <I.Profile fill={'rgb(255, 255, 255)'} />
        </S.IconWrapper>
      </S.Button>
    );
  }


  async function onAskConnect() {



    setIsLoading(true); await u.pause(1000);
    try {

      if (!connIds[props.id]) {
        const payload = {
          id: u.getRandomStr(28),
          createdAt: dayjs().unix(),
          receiverId: props.id,
          requesterId: userState.id,
          state: 'PENDING',
        };

        await f.create('connections', payload.id, payload);
        const newConn = { isMe: true, state: 'PENDING', id: payload.id };
        const nextConnsIds = { ...connIds, [props.id]: newConn };
        setConnIds(nextConnsIds);

      } else {
        await f.patch('connections', connIds[props.id].id, {state: 'PENDING'});
        const nextConnsIds = {...connIds};
        nextConnsIds[props.id] = { id: connIds[props.id].id, state: 'PENDING', isMe: true  };
        setConnIds(nextConnsIds);
      }


      await analytics().logEvent('Connect', {
        action: 'Request to Connect',
      });

      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function renderRequested() {

    return (
      <S.Button isSecondary isLoading={isLoading} onPress={onRemoveRequest} style={props.style} >
        Remove request
      </S.Button>
     );
  }


  function renderPending() {

    if (props.isShort || props.isOnList) {
      return (
        <S.Buttons>
          <S.CircleButton isSecondary isLoading={isLoading} onPress={onRejectConnect} {...props}>
            <I.Cross />
          </S.CircleButton>
          <S.CircleButton isLoading={isLoading} onPress={onAcceptConnect} {...props}>
            <I.Tick color="white" />
          </S.CircleButton>
        </S.Buttons>
      );
    }

    return (
      <>
        <S.Button isSecondary isLoading={isLoading} onPress={onRejectConnect}{...props}>
          Reject
        </S.Button>
        <S.Button isLoading={isLoading} onPress={onAcceptConnect} {...props}>
          Accept
        </S.Button>
     </>
     );

  }


  async function onAcceptConnect() {

    setIsLoading(true); await u.pause(1000);
    const currConn = {...connIds[props.id], state: 'ACCEPTED'};
    try {
      await f.patch('connections', currConn.id, {state: 'ACCEPTED'});
      const nextConnsIds = { ...connIds, [props.id]: currConn };
      setConnIds(nextConnsIds);
      setIsLoading(false);

      await analytics().logEvent('Connect', {
        action: 'Accept Connection',
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  async function onRejectConnect() {
    setIsLoading(true); await u.pause(1000);
    const currConn = {...connIds[props.id], state: 'REJECTED'};
    try {
      await f.patch('connections', currConn.id, {state: 'REJECTED'});
      const nextConnsIds = { ...connIds, [props.id]: currConn };
      setConnIds(nextConnsIds);
      setIsLoading(false);

      await analytics().logEvent('Connect', {
        action: 'Reject Connection',
      });

    } catch (err) {
      Sentry.captureException(err);
    }
  }

  async function onRemoveRequest() {
    setIsLoading(true); await u.pause(1000);
    const currConn = {...connIds[props.id], state: 'CANCELLED'};
    try {
      await f.patch('connections', currConn.id, {state: 'CANCELLED'});
      const nextConnsIds = { ...connIds, [props.id]: { ...connIds[props.id], substate: 'IGNORED' } };
      setConnIds(nextConnsIds);
      setIsLoading(false);

      await analytics().logEvent('Connect', {
        action: 'Remove Connection Request',
      });

    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function renderMessage() {

    return (
      <S.Message isLoading={isLoading} onPress={onGoChatPane} {...props}>
        <T.CM>Message</T.CM>
      </S.Message>
    );
  }


  async function onGoChatPane() {

    setIsLoading(true);

    try {

      if (!userState?.id) { return; };
      const client = StreamChat.getInstance(config.STREAM_PUBLIC);
      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) { await client.connectUser({id: userState.id}, token); };
      const hasOneMessage = { last_message_at: { '$gt': '1970-01-01T00:00:00Z' }};
      const hasMe = { type: 'messaging', members: { '$in': [userState.id] }};
      const filter = { '$and': [ hasOneMessage, hasMe ]};
      const opts = { limit: 30, watch: true, presence: true, message_limit: 500 };
      const sort = [{ last_message_at: -1 }];
      const rawChannels = await client.queryChannels(filter, sort, opts);
      const messages = sortChannels(rawChannels);

      const response = await (await fetch(`${config.BASE_PATH}/api/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([props.id]),
      })).json();
      await analytics().logEvent('Connect', {
        action: 'Click Message',
        label: 'New Chat Started',
      });

      messages ? nav.push('ChatPane', { members: [userState, ...response], messages }) : nav.push('ChatPane', { members: [userState, ...response] });

      return setIsLoading(false);

    } catch (err) {
      Sentry.captureException(err);
    }

    function sortChannels(channels) {

      for (const channel of channels) {
        const channelMembers = Object.entries(channel.state.members);
        if (channelMembers.length === 2 && channelMembers.flat().includes(props.id)) {
          
          return channel.state.messages;
        }
      }

      return null;
    }
  }
}



const S = {};

S.Button = styled(Button)`
  height: 35px;
  width: 130px;
`;

S.Buttons = styled.View`
  display: flex;
  flex-direction: row;
`;

S.CircleButton = styled(Button)`
  height: 35px;
  width: 35px;
  margin: 0 10px;
`;

S.Pending = styled(S.Button)`
  background: rgb(137, 137, 137);
`;

S.Message = styled(S.Button)`
  background: ${p => p.theme.bg.overlay};
`;

S.IconWrapper = styled.View`
  margin-left: 5px;
  margin-top: -3px;
`;
