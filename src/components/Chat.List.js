import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import { StreamChat } from 'stream-chat';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';
import FastImage from 'react-native-fast-image';
import * as R from 'ramda';


import config from '../../config';
import * as u from '../utils/index.js';
import * as T from './Typography';
import * as I from './Icons';
import ImageInitials from './ImageInitials';
import * as Atoms from '../atoms';


dayjs.extend(calendar);



const TIME_OPTS = {
  sameDay: 'HH:mm',
  lastDay: '[yesterday]',
  lastWeek: 'dddd',
  sameElse: 'DD/MM/YYYY',
};

export default function ChatList(props) {

  const nav = Navi.useNavigation();
  const { messages, read } = props.state;
  const { name, image } = props.data;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const members = u.mapToArr(props.state.members, (key, elm) => elm.user);
  const others = members.filter(elm => elm.id !== userState.id);
  const [ count, setCount ] = React.useState(read[userState.id]?.unread_messages);
  const [ message, setMessage ] = React.useState(R.last(messages));
  const [ isTyping, setIsTyping ] = React.useState(false);
  React.useEffect(onAttach, []);

  return (
    <S.Container onPress={() => nav.navigate('ChatPane', {members, messages, name, image})}>
      <S.ImageWrapper>
          {maybeImageGroup()}
      </S.ImageWrapper>
      <S.InnerContainer>
        <S.InnerTop>
          <T.CL weight={'bold'} opacity={1}>{props?.data?.name || others.reduce(getOthersName, []).join(', ')}</T.CL>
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


    function onNewMessage(evt) { setMessage(evt.message); setCount(currChannel.countUnread()); }
    function onMessageRead() { setCount(currChannel.countUnread()); }
    function onTypingStart(evt) { evt.user.id !== userState.id && setIsTyping(true); }
    function onTypingStop() { setIsTyping(false); }
  }


  function getOthersName(acc, elm, idx, self) {

    if (self.length === 1) { return [elm?.name ?? elm.nickname ?? 'undefined']; }
    return acc.concat(elm?.firstName ?? elm.nickname ?? 'undefined');
  }


  function getMaybeCount() {

    return (
      <S.Count count={count}>
        <T.CS colour={'white'} weight={'bold'}>
          {count}
        </T.CS>
      </S.Count>
    );
  }

  function maybeImageGroup() {

    if (props?.data?.image) { return <S.FastImage source={{uri: props?.data?.image}} />; }
    if (others?.length > 1) { return <I.Group width={55} height={55} />; }
    const [ other = {} ] = others ?? [];
    const subProps = { size: 'xl', ...other };
    return <ImageInitials {...subProps} />;
  }
}



const S = {};

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: 55px;
  height: 55px;
  border-radius: 30px;
`;

S.Container = styled.TouchableOpacity`
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-left: 15px;
  height: 80px;
`;

S.ImageWrapper = styled.View`
  width: 55px;
  height: 55px;
  border-radius: 30px;
  background: rgb(200, 200, 200);
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.InnerContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  margin-left: 10px;
  padding: 15px 0px;
  border-color: ${p => p.theme.bg.overlay};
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
