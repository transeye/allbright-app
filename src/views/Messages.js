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
import ChatList from '../components/Chat.List';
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

      if (!elm.item.isSearch) return <ChatList {...elm.item} />;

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

    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const filter = { type: 'messaging', members: { $in: [userState.id] } };
    const opts = { limit: 30, watch: true, message_limit: 500 };
    const rawChannels = await getChannels();
    setChannels(rawChannels.filter(hasMessages));
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  async function getChannels(store=[], nextOffset=0, limit=90) {

    const sort = [{ updated_at: -1 }];
    const filter = { type: 'messaging', members: { $in: [userState.id] } };
    const opts = { limit: 30, offset: nextOffset, watch: true, message_limit: 500 };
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
  function hasMessages(elm) {
    return elm.state?.messages?.length;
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
