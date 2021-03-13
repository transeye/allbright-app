import React from 'react';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import calendar from 'dayjs/plugin/calendar';
import dayjs from 'dayjs';

import * as sb from '../utils/sendbird';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import * as AuthContext from '../components/AuthContext';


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
const KEY = '@CHANNELS';


/**
 *
 *
 *
 */
export default function Messages(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ channels, setChannels ] = React.useState();
  React.useEffect(() => { getChannels(); }, []);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Messages'} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        {channels?.map(getConvo)}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getChannels() {

    const maybeCache = await AsyncStorage.getItem(KEY);
    if (maybeCache) setChannels(JSON.parse(maybeCache));

    const opts = {userId: auth.info.USER.id, userToken: auth.info.SB_TOKEN};
    const currUser = await sb.connect(opts);
    const channels = await sb.getChannels();
    setChannels(channels);

    const writeCache = JSON.stringify(channels);
    await AsyncStorage.setItem(KEY, writeCache);
  }

  /**
   *
   *
   *
   */
  function getConvo(elm) {

    const isFromMe = (elm.lastMessage._sender.userId === auth.info.USER.id);
    const currOthers = getOthersInfo(elm);
    const isRead = currOthers.every(other => elm.cachedReadReceiptStatus[other.userId] >= elm.lastMessage.createdAt);
    const initials = currOthers.map(other => ([other?.firstName?.charAt(0), other?.lastName?.charAt(0)].join('')));
    const imgUrls = currOthers.map(other => other.plainProfileUrl);
    const time = dayjs.unix(Math.floor(elm.lastMessage.createdAt / 1000)).calendar(null, TIME_OPTS);
    const subProps = {key: elm.url, onPress};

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
    function onPress() {
      const params = { channel: elm };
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
            <Icons.Group />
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
          <T.CS weight={'bold'} opacity={1}>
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
