import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { FlatList } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Nav from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';
import axios from 'axios';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';

import * as H from '../utils/hooks';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import ImageInitials from '../components/ImageInitials';
import Bubble from '../components/Chat.Bubble';
import config from '../../config';



dayjs.extend(calendar);



const TIME_OPTS = {
  sameDay: '[Today]',
  lastDay: '[Yesterday]',
  lastWeek: 'dddd',
  sameElse: 'DD/MM/YYYY',
};




const NOTCH = DeviceInfo.hasNotch();



export default function ChatPane(props) {

  const nav = Nav.useNavigation();

  const chosenProps = props.route.params;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const { channel, messages, isTyping, onlineStatus, onRefresh } = H.useWatchChannel(props.route.params);
  const appState = H.useAppState();
  const others = chosenProps.members.filter(e => e.id !== userState.id);
  const withDivider = React.useMemo(decorateMessages, [messages]);
  const [ channelInfo, setChannelInfo ] = React.useState(channel);
  const isOwner = channelInfo?.state?.membership?.role === 'owner';

  React.useEffect(() => setChannelInfo(channel), [channel]);
  React.useEffect(() => {
    if (appState === 'active' && channelInfo?.disconnected) onRefresh();
  }, [appState]);

  return (
    <S.BlurWrapper>
      <S.HeaderContainer>
        <S.BackWrapper onPress={() => props.navigation.pop()}>
          <I.ShortArrow />
        </S.BackWrapper>
        <S.ImageWrapper>
          {maybeImageGroup()}
        </S.ImageWrapper>
        <S.InfoContainerTouchable onPress={onPressProfile}>
          <ChannelInfo/>
        </S.InfoContainerTouchable>
      </S.HeaderContainer>
      { !channelInfo || !!channelInfo?.disconnected ? <S.ActivityIndicator /> :
        <S.AvoidingContainer>
          <FlatList
            data={withDivider}
            renderItem={getMessageItem}
            keyExtractor={e => e.id ?? e.time}
            contentContainerStyle={{paddingHorizontal: 15}}
            inverted={true}
          />
          <ChatInput channel={channelInfo} others={others} userState={userState} />
        </S.AvoidingContainer>
      }
    </S.BlurWrapper>
  );

  function ChannelInfo() {

    return (
    <>
      <T.CL weight={'bold'} opacity={1}>{channelInfo?.data?.name || chosenProps.name || others?.reduce(getOthersName, []).join(', ')}</T.CL>
      <T.CS opacity={0.7}>
        {isTyping ? 'typing...' : onlineStatus}
      </T.CS>
    </>
    );
  }


  function onPressProfile() {
    const owner = {isOwner: isOwner};

    if (others.length <= 1) props.navigation.navigate('Profile', others[0]);
    else props.navigation.navigate('ChatPane.Info', {...owner, ...props.route.params});
  }


  function getMessageItem(currElm) {

    const elm = currElm.item;
    if (elm._type === 'divider'){
      return (
        <S.TimeDividerContainer>
          <T.CXS opacity={0.5}>{elm.time.toUpperCase()}</T.CXS>
        </S.TimeDividerContainer>
      );
    }

      return <Bubble isGroup={others?.length > 1} onClick={(e)=> nav.navigate('Profile', e)} {...elm} />;
  }


  function decorateMessages() {

    if (!messages) { return; }
    const reversedList = [...messages].reverse();
    return reversedList.map(addFollowUp).reduce(byTimeDivider, []);


    function addFollowUp(elm, index) {
        return { ...elm, isFollowUp: reversedList[index + 1]?.user?.id === elm?.user?.id };
    }

    function byTimeDivider(acc, elm, idx, self) {

      const isFirstFromBottom = (idx === 0);
      const isLastFromBottom = (idx === (self.length - 1));
      const prevElm = acc[acc.length - 1];
      const prevTime = dayjs.unix(prevElm?.createdAt);
      const currTime = dayjs.unix(elm?.createdAt);
      const time = currTime.calendar(null, TIME_OPTS);

      if (self.length === 1) {
        acc.push(elm);
        acc.push({_type: 'divider', time, id: 'divider-' + time});
        return acc;
      }

      if (isFirstFromBottom) {
        acc.push(elm);
        return acc;
      }

      if (currTime.date() !== prevTime.date()) {
        const time = prevTime.calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', id: `div-${time}`, time});
      }

      if (isLastFromBottom) {
        acc.push(elm);
        acc.push({_type: 'divider', id: `div-${time}`, time});
        return acc;
      }

      acc.push(elm);
      return acc;
    }
  }


  function getOthersName(acc, elm, idx, self) {

    if (self.length === 1) { return [elm.name ?? 'undefined']; }
    return acc.concat(elm.firstName);
  }


  function maybeImageGroup() {
    if (channelInfo?.data?.image) { return <S.FastImage source={{uri: channelInfo?.data?.image}} />; }
    if (chosenProps.image) { return <S.FastImage source={{uri: chosenProps.image}} />; }
    if (others?.length > 1) { return <I.Group width={40} height={40} />; }
    const [ other = {} ] = others ?? [];
    const subProps = { size: 'mid', ...other };
    return <ImageInitials {...subProps} />;
  }
}



function ChatInput(props) {

  const [ text, setText ] = React.useState();
  const hasText = !!text;

  return (
    <S.InputContainer>
      <S.Input {...getInputProps()} />
      {hasText && (
        <S.Post onPress={onPressSubmit}>
          <T.CM weight={'bold'}>Send</T.CM>
        </S.Post>
      )}
    </S.InputContainer>
  );


  function getInputProps() {
    return {
      value: text,
      onChangeText: txt => { props.channel.keystroke(); setText(txt); },
    };
  }


  async function onPressSubmit(evt) {
    evt.preventDefault();
    setText('');
    try {
      await props.channel.sendMessage({text});
      await sendMessageNotification();

      await analytics().logEvent('Connect', {
        action: 'Click Submit',
        label: 'Chat message sent',
      });

    } catch (err) {
      Sentry.captureException(err);
    }
  }

  async function sendMessageNotification() {

    const members = (Object.values(props.channel.state.members)).map(member => {return member.user;});
    const offlineRecipients = members.filter(member => !member?.online && (member.id !== props.userState.id));
    const URL_PATH = `${config.BASE_PATH}/api/notification.messages`;
    const body = {message: text, recipients: offlineRecipients, channel: props.channel.data, sender: props.userState};
    await axios.post(URL_PATH, body);
  }
}

const S = {};

S.BlurWrapper = styled(BlurView).attrs(p => ({
  tint: p.theme.isDark ? 'dark' : 'light',
  intensity: p.theme.isDark ? 70 : 50,
}))`
  flex: 1;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 25px;
`;

S.AvoidingContainer = styled.KeyboardAvoidingView.attrs(() => ({
  keyboardVerticalOffset: NOTCH ? -25 : 0,
  contentContainerStyle: [{ flex: 1 }],
  behavior: 'position',
}))`
  flex: 1;
  position: relative;
  background: ${p => p.theme.bg.base};
`;

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: 40px;
  height: 40px;
  border-radius: 20px;
`;

S.HeaderContainer = styled.View`
  padding-top: ${NOTCH ? 50 : 30}px;
  padding-bottom: 5px;
  width: 100%;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-bottom-width: 0.5px;
  display: flex;
  flex-direction: row;
  z-index: 2;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  padding-left: 5px;
  padding-vertical: 6px;
`;

S.ImageWrapper = styled.View`
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background: rgb(200, 200, 200);
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.InfoContainerTouchable = styled.TouchableOpacity`
  margin-left: 10px;
`;

S.InfoContainer = styled.View`
  margin-left: 10px;
`;

S.MessagesContainer = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    flexDirection: 'column-reverse',
    justifyContent: 'flex-start',
  }],
}))`
  display: flex;
  padding: 0 15px;
`;

S.TimeDividerContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.overlay};
  border-radius: 8px;
  display: flex;
  height: 32px;
  margin: 10px auto;
  padding: 10px;
`;

S.InputContainer = styled.View`
  position: relative;
  width: 100%;
  padding-bottom: ${NOTCH ? 30 : 0}px;
  background: ${p => p.theme.bg.card};
  display: flex;
  flex-direction: row;
  align-items: flex-end;
`;

S.Input = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  placeholder: 'Write a message...',
  multiline: true,
  placeholderTextColor: p.theme.isDark ? 'rgb(140, 140, 140)' : null,
}))`
  flex: 1;
  min-height: 40px;
  font-size: 16px;
  padding: 10px;
  padding-left: 10px;
  background: ${p => p.theme.bg.card};
  color: ${p => p.theme.txt.primo};
  text-align-vertical: top;
`;

S.Post = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 50px;
  height: 20px;
  margin-right: 5px;
  margin-bottom: 10px;
`;
