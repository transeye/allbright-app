import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import { StreamChat } from 'stream-chat';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';
import * as R from 'ramda';


import config from '../../config';
import * as c from '../constants';
import * as u from '../utils/index.js';
import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import ImageInitials from './ImageInitials';
import * as Atoms from '../atoms';

/**
 *
 *
 *
 */
dayjs.extend(calendar);


/**
 *
 *
 *
 */
const TIME_OPTS = {
  sameDay: 'HH:mm',
  lastDay: '[yesterday]',
  lastWeek: 'dddd',
  sameElse: 'DD/MM/YYYY',
};


/**
 *
 *
  {
    cid: 'messaging:!members-w8lRgB4btL3VmD8OQsnlowffzijBKYThmwh2u6FAYWU',
    isTyping: false,
    initialized: true,
    data: {
      created_by: @User,
      last_message_at: '2021-04-13T23:55:42.263287Z',
      updated_at: '2021-04-13T23:55:42.108002Z',
      member_count: 2,
    },
    state: {
      last_message_at: '2021-04-13T23:55:42.263287Z',
      members: {
        1ffd9a5f2424947c629b018dd9445dc0: @Member,
        bf8c380d4739006b5d6dd6e39d6ff48f: @Member,
      },
      read: {
        1ffd9a5f2424947c629b018dd9445dc0: { last_read: '2021-04-13T23:55:42.263287Z', unread_messages: 0, user: @User },
        bf8c380d4739006b5d6dd6e39d6ff48f: { last_read: '2021-04-13T23:55:42.263287Z', unread_messages: 1, user: @User },
      },
      messages: @Array<{
        created_at: '2021-04-13T23:55:42.263287Z',
        _created_at: '2021-04-02T08:13:24.972Z',
        id: '8dd86d6c-e41b-49b4-ac1f-ad5d3d7b13a0',
        text: 'Hi Allison, it would be good to connect',
        status: 'received'
      }>
    }
  }

  @Member: {
    role: 'owner' | 'member',
    updated_at: '2021-04-13T23:55:42.11155Z',
    user_id: '1ffd9a5f2424947c629b018dd9445dc0',
    user: @User,
  }

  @User: {
    id: '1ffd9a5f2424947c629b018dd9445dc0',
    name: 'Luciana Hermida',
    profileImageUrl: 'https://digital-production-uploads-bucket.s3.amazonaws.com/3419b964-7036-491d-928d-974a6f5a1d87',
    online: false
  }
 *
 *
 */
export default function ChatList(props) {

  const nav = Navi.useNavigation();
  const { messages, read } = props.state;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const members = u.mapToArr(props.state.members, (key, elm) => elm.user);
  const others = members.filter(elm => elm.id !== userState.id);
  const [ count, setCount ] = React.useState(read[userState.id]?.unread_messages);
  const [ message, setMessage ] = React.useState(R.last(messages));
  const [ isTyping, setIsTyping ] = React.useState(false);
  React.useEffect(onAttach, []);

  return (
    <S.Container onPress={() => nav.navigate('ChatPane', {members, messages})}>
      <ImageInitials size={'xl'} {...others[0]} />
      <S.InnerContainer>
        <S.InnerTop>
          <T.B4>{others.reduce(getOthersName, []).join(', ')}</T.B4>
          <T.CM>{dayjs(message._created_at ?? message.created_at).calendar(null, TIME_OPTS)}</T.CM>
        </S.InnerTop>
        <S.InnerBottom>
          <S.MessageWrapper>
            <T.CS fontStyle={isTyping && 'italic'} numberOfLines={2} ellipsizeMode="tail">
              {isTyping ? 'typing...' : message.text}
            </T.CS>
          </S.MessageWrapper>
          <S.CountContainer>
            {!!count && getMaybeCount()}
          </S.CountContainer>
        </S.InnerBottom>
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onAttach() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const ids = R.pluck('id', members);
    const currChannel = client.channel('messaging', {members: ids});
    currChannel.on('typing.start', onTypingStart);
    currChannel.on('typing.stop', onTypingStop);
    currChannel.on('message.new', onNewMessage);
    currChannel.on('message.read', onMessageRead);

    return () => {
      currChannel.off('typing.start', onTypingStart);
      currChannel.off('typing.stop', onTypingStop);
      currChannel.off('message.new', onNewMessage);
      currChannel.off('message.read', onMessageRead);
    };

    /**
     *
     *
     *
     */
    function onNewMessage(evt) { setMessage(evt.message); setCount(currChannel.countUnread()); }
    function onMessageRead(evt) { setCount(currChannel.countUnread()); }
    function onTypingStart(evt) { evt.user.id !== userState.id && setIsTyping(true); }
    function onTypingStop(evt) { setIsTyping(false); }
  }

  /**
   *
   *
   *
   */
  function getOthersName(acc, elm, idx, self) {

    if (self.length === 1) return [elm?.name ?? elm.nickname ?? 'undefined'];
    return acc.concat(elm?.firstName ?? elm.nickname ?? 'undefined');
  }

  /**
   *
   *
   *
   */
  function getMaybeCount() {

    return (
      <S.Count count={count}>
        <T.CS color={'white'} weight={'bold'}>
          {count}
        </T.CS>
      </S.Count>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-left: 15px;
  height: 80px;
`;

S.InnerContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  margin-left: 10px;
  padding: 15px 0px;
  border-color: ${p => p.theme.bg.due};
  border-bottom-width: 0.5px;
`;

S.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-right: 15px;
`;

S.InnerBottom = styled.View`
  flex-grow: 1;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: stretch;
  margin-top: 5px;
`;

S.MessageWrapper = styled.View`
  flex: 1;
`;

S.CountContainer = styled.View`
  width: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.Count = styled.View`
  height: 20px;
  width: ${p => p.count < 10 ? 20 : p.count < 100 ? 25 : 30}px;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: red;
`;
