import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StreamChat } from 'stream-chat';
import { getPermissionsAsync, setBadgeCountAsync, setNotificationHandler, scheduleNotificationAsync } from 'expo-notifications';

import config from '../../config';
import * as H from '../utils/hooks';
import * as A from '../atoms';



export function Notifications(props) {

  const userState = Recoil.useRecoilValue(A.userState);
  const [ notifications, setNotifications ] = Recoil.useRecoilState(A.notifications);
  const { store } = H.useStreamFeed('notification', userState.id);
  React.useEffect(() => {setNotifications(store);}, [store]);

  return (
    <S.Container>
      {props.children}
      {!!notifications?.unread && (
        <S.SubContainer>
          <S.T>{notifications?.unread}</S.T>
        </S.SubContainer>
      )}
    </S.Container>
  );
}



export function Messages(props) {

  const [ notifications ] = Recoil.useRecoilState(A.notifications);
  const [ count, setCount ] = React.useState(0);
  React.useEffect(onAttach, []);

  React.useEffect(() => {
    setHomeBadge();
  }, [count, notifications]);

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


  function onAttach() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    client.on(onCurrEvent);
    return () => client.off(onCurrEvent);


    function onCurrEvent(evt) {

      // console.log(`onCurrEvent:evt:${userState.firstName}`, JSON.stringify(evt, null, 2));
      if (evt.type === 'notification.message_new') return setCount(evt.total_unread_count);
      if (evt.type === 'notification.mark_read') return setCount(evt.total_unread_count);
      if (evt.type === 'health.check' && evt.me) return setCount(evt.me.total_unread_count);
    }
  }

  async function setHomeBadge() {
    const settings = await getPermissionsAsync();
    if (settings?.ios?.allowsBadge) {
      const total = (count ?? 0) + (notifications?.unread ?? 0);
      await setBadgeCountAsync(total);
    }

  }
}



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
  color: white;
  font-weight: 600;
`;
