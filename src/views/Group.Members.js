import React from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';

import * as H from '../utils/hooks';
import { BasicHeader } from '../components/Header';
import * as Cards from '../components/Cards';


export default function GroupMembers(props) {

  const members = props.route.params.members;
  const [ users, onSearch, onNext ] = H.useGetInfoUsers(members);

  return (
    <S.Container>
      <BasicHeader name={'Members'} />
      <S.SearchInput onChangeText={onSearch} />
      <S.FlatList
        data={users}
        onEndReached={onNext}
        keyExtractor={onGetKey}
        ListEmptyComponent={<ActivityIndicator />}
        onEndReachedThreshold={0.8}
        renderItem={onGetUser}
      />
    </S.Container>
  );


  function onGetKey(elm) {

    return elm.user.uid ?? elm.user.id;
  }


  function onGetUser(elm) {

    return (<Cards.List {...elm.item.user} />);
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search members...',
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

S.FlatList = styled.FlatList.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 20,
  }],
}))`
  flex: 1;
`;
