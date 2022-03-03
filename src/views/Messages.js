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
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import ChatList from '../components/Chat.List';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';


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

  const userState = Recoil.useRecoilValue(A.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ searchText, setText ] = React.useState();
  const [ channels, setChannels ] = React.useState();
  React.useEffect(() => { onGetChannels(); }, []);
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


  function getInnerContent() {

    if (isLoading)
      return <S.ActivityIndicator />;


    if (R.isEmpty(channels))
      return (
        <S.InnerContainer>
          <U.Space height={20} />
          <T.CM>No conversations.</T.CM>
          <T.CM>Why you don't start a new one?</T.CM>
        </S.InnerContainer>
      );


    return (
      <S.FlatList
        ListHeaderComponent={renderHeader()}
        onEndReachedThreshold={0.8}
        onEndReached={onNext}
        renderItem={e => <ChatList {...e.item} />}
        keyExtractor={e => e.id}
        data={channels}
      />
    );
  }


  function renderHeader() {

    return (
      <S.SearchContainer>
        <S.SearchInput
          value={searchText}
          onChangeText={setText}
        />
      </S.SearchContainer>
    );
  }


  async function onGetChannels() {

    if (!userState?.id)  return;
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (!client._user) await client.connectUser({id: userState.id}, token);
    const hasOneMessage = { last_message_at: { '$gt': '1970-01-01T00:00:00Z' }};
    const hasMe = { type: 'messaging', members: { '$in': [userState.id] }};
    const filter = { '$and': [ hasOneMessage, hasMe ]};
    const opts = { limit: 30, watch: true, presence: true, message_limit: 500 };
    const sort = [{ last_message_at: -1 }];
    const rawChannels = await client.queryChannels(filter, sort, opts);
    setChannels(rawChannels);
    setIsLoading(false);
  }


  async function onNext() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const hasOneMessage = { last_message_at: { '$gt': '1970-01-01T00:00:00Z' }};
    const hasMe = { type: 'messaging', members: { '$in': [userState.id] }};
    const filter = { '$and': [ hasOneMessage, hasMe ]};
    const opts = { offset: channels.length, limit: 30, watch: true, presence: true, message_limit: 500 };
    const sort = [{ last_message_at: -1 }];
    const rawChannels = await client.queryChannels(filter, sort, opts);
    setChannels([ ...channels, ...rawChannels ]);
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.FlatList = styled.FlatList`
  flex: 1;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 20px;
`;

S.SearchContainer = styled.View``;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  autoCompleteType: 'off',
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

S.Absolute = styled.View`
  position: absolute;
  ${p => p.left && 'left: 0px;'}
  ${p => p.right && 'right: 0px;'}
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
