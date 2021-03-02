import React from 'react';
import styled from 'styled-components/native';
import { GiftedChat } from 'react-native-gifted-chat';
import dayjs from 'dayjs';

import * as sb from '../utils/sendbird';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
const TIME_OPTS = {
  sameDay: '[today at] HH:mm',
  lastDay: '[yesterday at] HH:mm',
  lastWeek: 'dddd [at] HH:mm',
  sameElse: 'DD/MM/YYYY',
};


/**
 *
 *
 *
 */
const TOKEN = '2ccdd8da2dd642eb21302e76051c4c0b081c12b5';
const USER_ID = 'ZqJxVrDuX1hTSWxldOA5cqAnNOl1';


/**
 *
 *
 *
 */
export default function ChatPane(props) {
  // console.log(`ChatPane:props`, props);
  const { channel } = props.route.params;
  const [ messages, setMessages ] = React.useState([]);
  React.useEffect(() => { getMessages(); }, [props.channel]);
  const others = React.useMemo(getOthersInfo, [channel]);
  const messGift = React.useMemo(() => messages.map(toGiftMessage), [messages]);
  const isGroup = (others.length > 1);

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.BackWrapper onPress={() => props.navigation.pop()} />
        <S.ImageWrapper>
          {maybeImageGroup()}
        </S.ImageWrapper>
        <S.InfoContainer>
          <T.B4>{others.reduce(getOthersName, []).join(', ')}</T.B4>
          <T.CS>{getSeenTimeOrMembers()}</T.CS>
        </S.InfoContainer>
      </S.HeaderContainer>
      <GiftedChat
        showUserAvatar={false}
        messages={messGift}
        user={{_id: 1}}
        onSend={onSendMessage}
        renderAvatar={null}
        textInputProps={{onFocus, onEndEditing}}
      />
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getMessages() {

    if (!channel) return;
    if (!channel.createPreviousMessageListQuery) return;
    const query = channel.createPreviousMessageListQuery();
    const responseQuery = await sb.getMessages(query);
    setMessages(responseQuery);
  }

  /**
   *
   *
   *
   */
  function getOthersInfo() {

    if (!channel) return;
    const byNotMyId = elm => elm.userId !== USER_ID;
    const others = channel.members.filter(byNotMyId);
    return others.map(elm => ({...elm, ...elm.metaData}));
  }

  /**
   *
   *
   *
   */
  function getOthersName(acc, elm, idx, self) {
    if (self.length === 1) return [elm.name ?? 'undefined'];
    return acc.concat(elm.firstName);
  }

  /**
   *
   *
   *
   */
  function getSeenTimeOrMembers() {

    if (isGroup) return '';
    const [ other ] = others;
    const unixTime = Math.floor(other?.lastSeenAt / 1000);
    const timeSeen = dayjs.unix(unixTime).calendar(null, TIME_OPTS);
    return unixTime ? `last seen ${timeSeen}` : 'online';
  }

  /**
   *
   *
   *
   */
  function maybeImageGroup() {

    if (isGroup) return <Icons.Group width={40} height={40} />;
    return <ImageInitials size={'mid'} {...others[0]} />;
  }

  /**
   *
   *
   *
   */
  function toGiftMessage(rawMessage) {

    const [ other ] = others;
    const isOther = (USER_ID !== rawMessage._sender.userId);
    const userGiftChatId = isOther ? 2 : 1;
    const userName = isOther ? other.name : 'Bes';

    return {
      _id: rawMessage.messageId,
      text: rawMessage.message,
      createdAt: new Date(rawMessage.createdAt),
      user: {_id: userGiftChatId, name}
    };
  }

  /**
   *
   *
   *
   */
  async function onSendMessage() {}

  /**
   *
   *
   *
   */
  function renderFooter() {}

  /**
   *
   *
   *
   */
  function onFocus() {}

  /**
   *
   *
   *
   */
  function onEndEditing() {}
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  /* display: flex;
  justify-content: center;
  align-items: center; */
`;

S.HeaderContainer = styled.View`
  padding-top: 50px;
  padding-bottom: 16px;
  width: 100%;
  /* background: rgb(255, 255, 255); */
  background: rgb(250, 125, 0);
  border-color: rgb(242, 231, 223);
  border-bottom-width: 1px;
  display: flex;
  flex-direction: row;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  background: yellow;
`;

S.ImageWrapper = styled.TouchableOpacity`
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background: rgb(200, 200, 200);
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.InfoContainer = styled.TouchableOpacity`
  margin-left: 5px;
`;
