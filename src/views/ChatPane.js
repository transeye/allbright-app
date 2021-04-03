import React from 'react';
import styled from 'styled-components/native';
import RN, { StyleSheet, Platform, useColorScheme } from 'react-native';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';
import { StreamChat } from 'stream-chat';

import * as sb from '../utils/sendbird';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import * as AuthContext from '../components/AuthContext';
import ImageWhite from '../assets/images/chat-pane.bright.png';
import ImageDark from '../assets/images/chat-pane.dark.png';
import * as Theme from '../components/Theme';
import Bubble from '../components/Chat.Bubble';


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
const COLORS = [
  ''
];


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
 *
 *
 */
export default function ChatPane(props) {

  console.log(`ChatPane:props`, props);
  const auth = React.useContext(AuthContext.Context);
  const { channel } = props.route.params;
  const [ messages, setMessages ] = React.useState(props.messages);
  React.useEffect(() => { getMessages(); }, [props.channel]);
  const others = React.useMemo(getOthersInfo, [channel]);
  const messagesWithDivider = React.useMemo(insertTimeDivider, [messages]);
  const isDark = (useColorScheme() === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const isGroup = (others?.length > 1);

  return (
    <S.Container isDark={isDark}>
      <FastImage source={isDark ? ImageWhite : ImageDark} style={SS.background} />
      <S.BlurWrapper tint={isDark ? 'dark' : 'light'} intensity={isDark ? 70 : 50}>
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
        <S.MessagesContainer>
          {messagesWithDivider?.map(getMessageItem)}
        </S.MessagesContainer>
        <ChatInput />
      </S.BlurWrapper>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getMessageItem(elm, idx) {

    if (elm._type === 'divider') {
      return (
        <S.TimeDividerContainer key={idx}>
          <T.XS>{elm.time}</T.XS>
        </S.TimeDividerContainer>
      );
    }

    return (
      <Bubble key={idx} {...elm} />
    );
  }

  /**
   *
   *
   *
   */
  function ChatInput(props) {

    const [ text, setText ] = React.useState();
    const subProps = {value: text, onChangeText: setText};

    return (
      <S.InputContainer>
        <S.Input {...subProps} />
        {!!text && (
          <S.Post onPress={onPress}>
            <T.CMB>Post</T.CMB>
          </S.Post>
        )}
      </S.InputContainer>
    );

    /**
     *
     *
     *
     */
    function onPress() {
      onSendMessage(text);
      setText();
    }
  }

  /**
   *
   *
   *
   */
  function insertTimeDivider() {

    if (!messages) return;
    return messages.reduce(byTimeDivider, []).reverse();

    /**
     *
     *
     *
     */
    function byTimeDivider(acc, elm, idx, self) {

      if (self.length === 1) {
        elm._type = 'message';
        elm.time = dayjs(elm.createdAt).format('HH:mm');
        acc.push(elm);

        const time = dayjs.unix(Math.floor(elm.createdAt / 1000)).calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', time});
        return acc;
      }

      if (idx === 0) {
        elm._type = 'message';
        elm.time = dayjs(elm.createdAt).format('HH:mm');
        acc.push(elm);
        return acc;
      }

      if (idx === (self.length - 1)) {
        elm._type = 'message';
        elm.time = dayjs(elm.createdAt).format('HH:mm');
        acc.push(elm);

        const time = dayjs.unix(Math.floor(elm.createdAt / 1000)).calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', time});
        return acc;
      }

      const prevElm = acc[acc.length - 1];
      const prevTime = dayjs.unix(Math.floor(prevElm.createdAt / 1000));
      const currTime = dayjs.unix(Math.floor(elm.createdAt / 1000));

      if (currTime.date() !== prevTime.date()) {
        const time = prevTime.calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', time});
      }

      elm._type = 'message';
      elm.time = dayjs(elm.createdAt).format('HH:mm');
      acc.push(elm);
      return acc;
    }
  }

  /**
   *
   *
   *
   */
  async function getMessages() {

    const client = StreamChat.getInstance("drsmn8k6qbrv");
    console.log(`client`, client);
    // if (!channel) return;
    // if (!channel.createPreviousMessageListQuery) return;
    // const query = channel.createPreviousMessageListQuery();
    // const responseQuery = await sb.getMessages(query);
    // setMessages(responseQuery);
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
  async function onSendMessage(text) {

    const raw = {
      messageId: (Math.random() * 1000).toFixed(),
      createdAt: new Date(),
      _sender: { userId: 1 },
      message: text,
    };

    setMessages(prev => prev.concat(raw));
  }

  /**
   *
   *
   *
   */
  function renderFooter() {
    return <U.Space height={30} />;
  }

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
    opacity: 0.4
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

S.Container = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -25 : 0,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height', // 'position'
}))`
  flex: 1;
  position: relative;
  background: ${p => p.isDark ? 'rgb(13, 20, 24)' : 'rgb(230, 221, 213)'};
`;

S.HeaderContainer = styled.View`
  padding-top: ${NOTCH ? 50 : 30}px;
  padding-bottom: 5px;
  width: 100%;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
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

S.MessagesContainer = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    justifyContent: 'flex-end'
  }]
}))`
  display: flex;
  padding: 0 15px;
`;

S.TimeDividerContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.due};
  border-radius: 8px;
  display: flex;
  height: 32px;
  margin: 10px auto;
  padding: 10px;
`;

S.InputContainer = styled.View`
  position: relative;
  width: 100%;
  padding-bottom: ${NOTCH ? 30 : 5}px;
  background: ${p => p.theme.bg.primo};
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.Input = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  placeholder: 'Write a message...',
}))`
  flex: 1;
  height: 40px;
  font-size: 16px;
  padding-left: 10px;
  background: ${p => p.theme.bg.primo};
  color: ${p => p.theme.txt.primo};
`;

S.Post = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 50px;
  height: 20px;
  margin-right: 5px;
`;
