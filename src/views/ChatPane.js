import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, Platform, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as sb from '../utils/sendbird';
import * as c from '../constants';
import * as u from '../utils';
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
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
  sameDay: '[Today]',
  lastDay: '[Yesterday]',
  lastWeek: 'dddd',
  sameElse: 'DD/MM/YYYY',
};


/**
 *
 *
 *
 */
const TIME_ONLINE = {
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
 */
const IS_REVERSE = true;


/**
 *
 *
 *
 *
 *
 */
export default function ChatPane(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const { channel, messages, isTyping, onSend } = H.useWatchChannel(props.route.params);
  const others = props.route.params.members;
  const withDivider = React.useMemo(insertTimeDivider, [messages]);

  return (
    <S.BlurWrapper>
      <S.HeaderContainer>
        <S.BackWrapper onPress={() => props.navigation.pop()}>
          <I.ShortArrow />
        </S.BackWrapper>
        <S.ImageWrapper>
          {maybeImageGroup()}
        </S.ImageWrapper>
        <S.InfoContainer onPress={onPressProfile}>
          <T.B4>{others?.reduce(getOthersName, []).join(', ')}</T.B4>
          <T.CS>{getSeenTimeOrMembers()}</T.CS>
        </S.InfoContainer>
      </S.HeaderContainer>
      <S.AvoidingContainer>
        <FlatList
          data={withDivider}
          renderItem={getMessageItem}
          keyExtractor={e => e.id ?? e.time}
          contentContainerStyle={{paddingHorizontal: 15}}
          inverted={true}
        />
        <ChatInput />
      </S.AvoidingContainer>
    </S.BlurWrapper>
  );

  /**
   *
   *
   *
   */
  function onPressProfile() {

    const { members } = props.route.params;
    if (members.length > 1) return;
    props.navigation.navigate('Profile', members[0]);
  }

  /**
   *
   *
   *
   */
  function getMessageItem(currElm, idx) {

    const elm = currElm.item;
    if (elm._type === 'divider') {
      return (
        <S.TimeDividerContainer>
          <T.XS>{elm.time.toUpperCase()}</T.XS>
        </S.TimeDividerContainer>
      );
    }

    return <Bubble {...elm} />;
  }

  /**
   *
   *
   *
   */
  function ChatInput(props) {

    const [ text, setText ] = React.useState();
    const hasText = !!text;

    return (
      <S.InputContainer>
        <S.Input {...getInputProps()} />
        {hasText && (
          <S.Post onPress={onPressSubmit}>
            <T.CMB>Send</T.CMB>
          </S.Post>
        )}
      </S.InputContainer>
    );

    /**
     *
     *
     *
     */
    function getInputProps() {
      return {
        value: text,
        onChangeText: txt => { channel.keystroke(); setText(txt); },
        onSubmitEditing: onPressSubmit,
        blurOnSubmit: false,
      };
    }
    /**
     *
     *
     *
     */
    function onPressSubmit(evt) {
      evt.preventDefault();
      onSend(text);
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
    return [...messages].reverse().reduce(byTimeDivider, []);

    /**
     *
     *
     *
     */
    function byTimeDivider(acc, elm, idx, self) {

      const isOnlyOneMessage = (self.length === 1);
      const isFirstFromBottom = (idx === 0);
      const isLastFromBottom = (idx === (self.length - 1));

      if (self.length === 1) {
        acc.push(elm);

        const time = dayjs.unix(elm.createdAt).calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', time, id: 'divider-' + time});
        return acc;
      }

      if (isFirstFromBottom) {
        acc.push(elm);
        return acc;
      }

      const prevElm = acc[acc.length - 1];
      const prevTime = dayjs.unix(prevElm.createdAt);
      const currTime = dayjs.unix(elm.createdAt);

      if (currTime.date() !== prevTime.date()) {
        const time = prevTime.calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', id: `div-${time}`, time});
      }

      if (isLastFromBottom) {
        acc.push(elm);
        const time = dayjs.unix(elm.createdAt).calendar(null, TIME_OPTS);
        acc.push({_type: 'divider', id: `div-${time}`, time});
        return acc;
      }

      acc.push(elm);
      return acc;
    }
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

    if (isTyping) return 'Typing...';
    if (others?.length > 1) return '';
    const [ other = {} ] = others ?? [];
    const unixTime = Math.floor(other?.lastSeenAt / 1000);
    const timeSeen = dayjs.unix(unixTime).calendar(null, TIME_ONLINE);
    return unixTime ? `last seen ${timeSeen}` : 'online';
  }

  /**
   *
   *
   *
   */
  function maybeImageGroup() {

    if (others?.length > 1) return <I.Group width={40} height={40} />;
    const [ other = {} ] = others ?? [];
    return <ImageInitials size={'mid'} {...other} />;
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

S.BlurWrapper = styled(BlurView).attrs(p => ({
  tint: p.theme.isDark ? 'dark' : 'light',
  intensity: p.theme.isDark ? 70 : 50,
}))`
  flex: 1;
`;

S.AvoidingContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -25 : 0,
  // behavior: Platform.OS === 'ios' ? 'padding' : 'height',
  contentContainerStyle: [{ flex: 1 }],
  behavior: 'position',
}))`
  flex: 1;
  position: relative;
  background: ${p => p.theme.bg.zero};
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
  z-index: 2;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  padding-left: 5px;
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

S.InfoContainer = styled.TouchableOpacity`
  margin-left: 10px;
`;

S.MessagesContainer = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    flexDirection: 'column-reverse',
    justifyContent: 'flex-start',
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
  padding-bottom: ${NOTCH ? 30 : 0}px;
  background: ${p => p.theme.bg.primo};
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
  background: ${p => p.theme.bg.primo};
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
