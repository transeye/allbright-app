import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Platform, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import calendar from 'dayjs/plugin/calendar';
import { StreamChat } from 'stream-chat';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils/index.js';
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
  React.useEffect(() => { onInit(); }, []);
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
      {getInnerContent()}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    if (isLoading) {
      return (
        <S.Container>
          <S.SearchContainer>
            <S.SearchInput value={text} onChangeText={onChangeText} />
          </S.SearchContainer>
          <U.Space height={20} />
          <ActivityIndicator />
        </S.Container>
      );
    }

    if (!channels?.length) {
      return (
        <S.Container>
          <S.SearchContainer>
            <S.SearchInput value={text} onChangeText={onChangeText} />
          </S.SearchContainer>
          <S.InnerContainer>
            <U.Space height={20} />
            <T.CM>No conversations.</T.CM>
            <T.CM>Why you don't start a new one?</T.CM>
          </S.InnerContainer>
        </S.Container>
      );
    };

    return (
      <FlatList
        showsVerticalScrollIndicator={false}
        data={[{isSearch: true, id: '_'}, ...channels]}
        renderItem={subRender}
        keyExtractor={elm => elm.id}
      />
    );

    /**
     *
     *
     *
     */
    function subRender(elm) {

      if (!elm.item.isSearch) return getConvo(elm.item);

      return (
        <S.SearchContainer>
          <S.SearchInput value={text} onChangeText={onChangeText} />
        </S.SearchContainer>
      );
    }
  }

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_CHANNELS);
    // if (maybeCache) RN.unstable_batchedUpdates(() => { setChannels(JSON.parse(maybeCache)); setIsLoading(false); });

    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    if (!client._user) await client.connectUser({id: userState.id}, token);

    const filter = { type: 'messaging', members: { $in: [userState.id] } };
    const opts = { limit: 30, watch: true, message_limit: 500 };
    // const rawChannels = await client.queryChannels(filter, [{ updated_at: -1 }], opts);
    const rawChannels = await getChannels();
    const currChannels = rawChannels.filter(hasMessages).sort(byMostRecentLastMessage).map(toSimpleFormat);
    RN.unstable_batchedUpdates(() => { setChannels(currChannels); setIsLoading(false); });
    await AsyncStorage.setItem(c.CACHE_CHANNELS, JSON.stringify(currChannels));
  }

  /**
   *
   *
   *
   */
  function hasMessages(elm) {
    return elm.state.messages.length;
  }

  /**
   *
   *
   *
   */
  function byMostRecentLastMessage(a, b) {

    const aLast = R.last(a.state.messages);
    const bLast = R.last(b.state.messages);
    if (!aLast || !bLast) return -1;
    const aTime = dayjs(aLast._created_at ?? aLast.created_at).unix();
    const bTime = dayjs(bLast._created_at ?? bLast.created_at).unix();
    return bTime - aTime;
  }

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
  function toSimpleFormat(elm) {

    const members = u.mapToArr(elm.state.members, (key, elm) => elm.user);
    const creator = elm.data.created_by;
    const others = members.filter(elm => elm.id !== userState.id);
    const messages = elm.state.messages.map(toChatPaneFormat);

    return {
      id: elm.cid,
      creator: creator,
      members: others,
      read: elm.state.read,
      messages: messages,
    };

    /**
     *
     *
     */
    function toChatPaneFormat(raw) {

      return {
        id: raw.id,
        text: raw.text,
        createdAt: dayjs(raw._created_at ?? raw.created_at).unix(),
        user: { id: raw.user.id, name: raw.user.name },
        isMe: raw.user.id === userState.id,
      };
    }
  }

  /**
   *
   *
   *
   */
  async function getChannels(store=[], nextOffset=0, limit=90) {

    const sort = [{ updated_at: -1 }];
    const filter = { type: 'messaging', members: { $in: [userState.id] } };
    const opts = { limit: 30, offset: nextOffset, watch: false, message_limit: 500 };
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const currChannels = await client.queryChannels(filter, sort, opts);
    store.push(...currChannels);
    console.log('QUERY OFFSET:', String(nextOffset).padStart(4, '0'), String(currChannels.length).padStart(2, '0'));
    if (currChannels.length >= 30 && limit > nextOffset) return getChannels(store, nextOffset + 30, limit);
    return store;
  }

  /**
   *
   *
   *
   */
  function getConvo(elm) {

    const message = R.last(elm.messages) ?? {};
    const isFromMe = (message.user?.id === userState.id);
    const inits = elm.members.map(other => ([other?.firstName?.charAt(0), other?.lastName?.charAt(0)].join('')));
    const isRead = elm.members.every(other => elm.read[other.id] >= message._created_at ?? message.created_at);
    const imgUrls = elm.members.map(other => other.profileImageUrl);
    const time = dayjs.unix(message.createdAt).calendar(null, TIME_OPTS);

    return (
      <S.ItemContainer onPress={onPressChannel}>
        {maybeImageGroup()}
        <S.ItemInnerMain>
          <S.ItemInnerTop>
            <T.B4>{elm.members.reduce(getOthersName, []).join(', ')}</T.B4>
            <T.CM>{time}</T.CM>
          </S.ItemInnerTop>
          <S.ItemInnerBottom>
            <S.MessageWrapper>
              <T.CS numberOfLines={2} ellipsizeMode="tail">
                {message.text}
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
      const params = { id: elm.id, members: elm.members, messages: elm.messages };
      props.navigation.navigate('ChatPane', params);
    }

    /**
     *
     *
     *
     */
    function maybeImageGroup() {

      if (elm.members.length > 2) {
        return (
          <S.GroupWrap>
            <I.Group />
          </S.GroupWrap>
        );
      }

      const [ other ] = elm.members;
      return (<ImageInitials size={'xl'} {...other} />);
    }

    /**
     *
     *
     *
     */
    function getMaybeCount() {

      const count = elm.read[userState.id]?.unread_messages;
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
  function getOthersName(acc, elm, idx, self) {

    if (self.length === 1) return [elm?.name ?? elm.nickname ?? 'undefined'];
    return acc.concat(elm?.firstName ?? elm.nickname ?? 'undefined');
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
  width: 100%;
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
