import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import * as stream from 'getstream';

import config from '../../config';
import * as c from '../constants';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 */
export function Notifications(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ count, setCount ] = React.useState();
  React.useEffect(onAttach, []);

  return (
    <S.Container>
      {props.children}
      <S.SubContainer>
        <S.T>2</S.T>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onAttach() {

    let notification;

    (async function() {
      const token = await AsyncStorage.getItem(c.FEED_TOKEN);
      const client = stream.connect(config.STREAM_PUBLIC, token, config.STREAM_APP_ID);
      notification = client.feed('notification', userState.id);
      notification.subscribe(onUpdate).then(onSuccess, onError);
    }());

    return () => notification.unsubscribe();

    /**
     *
     *
     *
     */
    function onSuccess() { console.log(`onAttach:onSuccess`); }
    function onError() { console.log(`onAttach:onError`); }

    /**
     *
     *
     *
     */
    function onUpdate(data) { console.log(`onUpdate:data`, data); }
  }
}


/**
 *
 *
 *
 */
export function Messages(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ count, setCount ] = React.useState();
  React.useEffect(onAttach, []);

  return (
    <S.Container>
      {props.children}
      {!!count && (
        <S.SubContainer isLarge={count > 9}>
          <S.T>{count > 9 ? '9+' : count}</S.T>
        </S.SubContainer>
      )}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onAttach() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    client.on(onCurrEvent);
    return () => client.off(onCurrEvent);

    /**
     *
     *
     */
    function onCurrEvent(evt) {

      // console.log(`onCurrEvent:evt:${userState.firstName}`, JSON.stringify(evt, null, 2));
      if (evt.type === 'notification.message_new') return setCount(evt.total_unread_count);
      if (evt.type === 'notification.mark_read') return setCount(evt.total_unread_count);
      if (evt.type === 'health.check' && evt.me) return setCount(evt.me.total_unread_count);
    }
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  position: relative;
`;

S.SubContainer = styled.View`
  position: absolute;
  right: -5px;
  top: -5px;
  width: ${p => p.isLarge ? 28 : 20}px;
  height: 20px;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  background: rgb(255, 30, 78);
  padding-left: 1px;
`;

S.T = styled.Text`
  font-size: 14px;
  color: rgb(255, 255, 255);
  font-weight: 600;
`;
