import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import { GiftedChat, Bubble } from 'react-native-gifted-chat';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import dayjs from 'dayjs';

import * as sb from '../utils/sendbird';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import * as AuthContext from '../components/AuthContext';
import ImageWhite from '../assets/images/chat-pane.bright.png';
import ImageDark from '../assets/images/chat-pane.dark.png';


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


const COLORS = [
  ''
];


/**
 *
 *
 *
 *
 *
 */
export default function ChatPane(props) {

  const auth = React.useContext(AuthContext.Context);
  const { channel } = props.route.params;
  const [ messages, setMessages ] = React.useState([]);
  React.useEffect(() => { getMessages(); }, [props.channel]);
  const others = React.useMemo(getOthersInfo, [channel]);
  const messGift = React.useMemo(() => messages.map(toGiftMessage), [messages]);
  const isGroup = (others?.length > 1);

  return (
    <S.Container>
      <FastImage source={ImageDark} style={SS.background} />
      <S.BlurWrapper tint="dark" intensity={70}>
        <S.HeaderContainer>
          <S.BackWrapper onPress={() => props.navigation.pop()}>
            <Icons.ShortArrow />
          </S.BackWrapper>
          <S.ImageWrapper>
            {maybeImageGroup()}
          </S.ImageWrapper>
          <S.InfoContainer>
            <T.B4>{others?.reduce(getOthersName, []).join(', ')}</T.B4>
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
          renderBubble={renderBubble}
          renderUsernameOnMessage={isGroup}
        />
        <S.White />
      </S.BlurWrapper>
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
  function renderBubble(subProps) {
    // console.log(`renderBubble:subProps`, subProps);
    return <Bubble {...subProps} />;
  }

  /**
   *
   *
   *
   */
  function getOthersInfo() {

    if (!channel) return;
    const byNotMyId = elm => elm.userId !== auth.info.USER.id;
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
    const [ other = {} ] = others ?? [];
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
    const [ other = {} ] = others ?? [];
    return <ImageInitials size={'mid'} {...other} />;
  }

  /**
   *
   *
   *
   */
  function toGiftMessage(rawMessage) {

    const [ other ] = others;
    const isOther = (auth.info.USER.id !== rawMessage._sender.userId);
    const userGiftChatId = isOther ? rawMessage._sender.userId : 1;
    const userName = isOther ? other.name : 'Bes';

    return {
      _id: rawMessage.messageId,
      text: rawMessage.message,
      createdAt: new Date(rawMessage.createdAt),
      user: { _id: userGiftChatId, name: userName }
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
const SS = StyleSheet.create({
  background: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.2
  }
});


/**
 *
 *
 *
 */
const S = {};

S.BlurWrapper = styled(BlurView)`
  flex: 1;
`;

S.Container = styled.View`
  flex: 1;
  position: relative;
  /* background-color: rgb(230, 221, 213); */
  background-color: rgb(13, 20, 24);
`;

S.HeaderContainer = styled.View`
  padding-top: 50px;
  padding-bottom: 5px;
  width: 100%;
  background: rgb(255, 255, 255);
  /* background: rgb(250, 125, 0); */
  border-color: rgb(242, 231, 223);
  border-bottom-width: 0.5px;
  display: flex;
  flex-direction: row;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  padding-left: 5px;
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
  margin-left: 10px;
`;

S.White = styled.View`
  position: absolute;
  bottom: 0;
  height: 40px;
  width: 100%;
  background: rgb(255, 255, 255);
`;
