import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import ChatList from '../components/Chat.List';
import { BasicHeader } from '../components/Header';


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

    if (isLoading) { return <S.ActivityIndicator />; }


    if (R.isEmpty(channels)) {
      return (
        <S.InnerContainer>
          <U.Space height={20} />
          <T.CM>No conversations.</T.CM>
          <T.CM>Why you don't start a new one?</T.CM>
        </S.InnerContainer>
      );
    }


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

    if (!userState?.id) { return; }
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (!client._user) { await client.connectUser({id: userState.id}, token); }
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
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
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
