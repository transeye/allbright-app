import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';

import * as c from '../constants';
import * as sb from '../utils/sendbird';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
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
 *
 */
export default function Messages(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ text, onChangeText ] = React.useState();
  const [ channels, setChannels ] = React.useState();
  React.useEffect(() => { getChannels(); }, []);
  const onNewMessage = () => props.navigation.push('NewMessage');

  return (
    <S.Container>
      <BasicHeader {...props} name={'Messages'}>
        <S.Absolute right>
          <S.IconWrap onPress={onNewMessage}>
            <I.Pen />
          </S.IconWrap>
        </S.Absolute>
      </BasicHeader>
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <S.SearchContainer>
          <S.SearchInput value={text} onChangeText={onChangeText} />
        </S.SearchContainer>
        {getChannelsRes()}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getChannelsRes() {

    if (isLoading) {
      return (
        <React.Fragment>
          <U.Space height={20} />
          <ActivityIndicator />
        </React.Fragment>
      );
    }

    if (!channels?.length) {
      return (
        <S.InnerContainer>
          <U.Space height={20} />
          <T.CM>No conversations.</T.CM>
          <T.CM>Why you don't start a new one?</T.CM>
        </S.InnerContainer>
      );
    };

    return channels?.map(getConvo);
  }

  /**
   *
   *
   *
   */
  async function getChannels() {

    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    const maybeCache = await AsyncStorage.getItem(c.CACHE_CHANNELS);
    if (maybeCache) RN.unstable_batchedUpdates(() => { setChannels(JSON.parse(maybeCache)); setIsLoading(false); });
    const opts = {userId: userState.id, userToken: token};
    const chatUser = await sb.connect(opts);
    const channels = await sb.getChannels();
    RN.unstable_batchedUpdates(() => { setChannels(channels); setIsLoading(false); });
    const writeCache = JSON.stringify(channels);
    await AsyncStorage.setItem(c.CACHE_CHANNELS, writeCache);
  }

  /**
   *
   *
   *
   */
  function getConvo(elm) {

    const isFromMe = (elm.lastMessage._sender.userId === userState.id);
    const currOthers = getOthersInfo(elm);
    const isRead = currOthers.every(other => elm.cachedReadReceiptStatus[other.userId] >= elm.lastMessage.createdAt);
    const initials = currOthers.map(other => ([other?.firstName?.charAt(0), other?.lastName?.charAt(0)].join('')));
    const imgUrls = currOthers.map(other => other.plainProfileUrl);
    const time = dayjs.unix(Math.floor(elm.lastMessage.createdAt / 1000)).calendar(null, TIME_OPTS);
    const subProps = {key: elm.url, onPress: onPressChannel};

    return (
      <S.ItemContainer {...subProps}>
        {maybeImageGroup()}
        <S.ItemInnerMain>
          <S.ItemInnerTop>
            <T.B4>{currOthers.reduce(getOthersName, []).join(', ')}</T.B4>
            <T.CM>{time}</T.CM>
          </S.ItemInnerTop>
          <S.ItemInnerBottom>
            <S.MessageWrapper>
              <T.CS numberOfLines={2} ellipsizeMode="tail">
                {elm.lastMessage.message}
              </T.CS>
            </S.MessageWrapper>
            <S.CountContainer>
              {getMaybeCount()}
            </S.CountContainer>
          </S.ItemInnerBottom>
        </S.ItemInnerMain>
      </S.ItemContainer>
    );

    /**
     *
     *
     *
     */
    function onPressChannel() {
      const params = { channel: elm, users: currOthers };
      props.navigation.push('ChatPane', params);
    }

    /**
     *
     *
     *
     */
    function maybeImageGroup() {

      const isGroup = elm.joinedMemberCount > 2;
      if (isGroup) {
        return (
          <S.GroupWrap>
            <I.Group />
          </S.GroupWrap>
        );
      }

      return (
        <ImageInitials
          size={'xl'}
          {...currOthers[0]}
        />
      );
    }

    function getMaybeCount() {

      const count = elm.unreadMessageCount;
      const noNewMessage = count < 1;
      if (noNewMessage) return null;

      return (
        <S.CountWrapper count={count}>
          <T.CS color={'white'} weight={'bold'}>
            {count}
          </T.CS>
        </S.CountWrapper>
      );
    }
  }

  /**
   *
   *
   *
   */
  function byMostRecent(a, b) {
    const aTime = a.lastMessage.createdAt;
    const bTime = b.lastMessage.createdAt;
    return bTime - aTime;
  }

  /**
   *
   *
   *
   */
  function getOthersInfo(channel) {

    if (!channel) return;
    const byNotMyId = elm => elm.userId !== userState.id;
    const others = channel.members.filter(byNotMyId);
    return others.map(elm => ({id: elm.userId, name: elm.nickname, ...elm, ...elm.metaData}));
  }

  /**
   *
   *
   *
   */
  function getOthersName(acc, elm, idx, self) {
    if (self.length === 1) return [elm.name ?? elm.nickname ?? 'undefined'];
    return acc.concat(elm.firstName);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`
  flex: 1;
`;

S.SearchContainer = styled.View`

`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  autoCompleteType: 'off',
  autoCorrect: false,
  importantForAutofill: 'no',
  dataDetectorTypes: 'none',
  placeholder: 'Search...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-horizontal: 15px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-width: 1px;
`;

S.InnerContainer = styled.View`
  display: flex;
  align-items: center;
  padding-top: 50px;
`;

S.ItemContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-left: 15px;
  height: 80px;
`;

S.ItemInnerMain = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  margin-left: 10px;
  padding: 15px 0px;
  border-color: ${p => p.theme.bg.due};
  border-bottom-width: 0.5px;
`;

S.ItemInnerTop = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-right: 15px;
`;

S.ItemInnerBottom = styled.View`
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

S.CountWrapper = styled.View`
  height: 20px;
  width: ${p => p.count < 10 ? 20 : p.count < 100 ? 25 : 30}px;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: red;
`;

S.GroupWrap = styled.View`
  width: 55px;
  height: 55px;
  border-radius: 30px;
  background: rgb(242, 231, 223);
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.Absolute = styled.View`
  position: absolute;
  ${p => p.left && `left: 0px;`}
  ${p => p.right && `right: 0px;`}
`;

S.IconWrap = styled.TouchableOpacity`
  width: 38px;
  height: 38px;
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  margin-right: 15px;
`;
