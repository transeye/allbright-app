import React from 'react';
import * as Recoil from 'recoil';
import RN, { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import * as A from '../atoms';
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import * as Cards from '../components/Cards';


/**
 *
 *
 *
 */
export default function GroupMembers(props) {

  const nav = Navi.useNavigation();
  const members = props.route.params.members;
  const userState = Recoil.useRecoilValue(A.userState);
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

  /**
   *
   *
   *
   */
  function onGetKey(elm) {

    return elm.user.uid ?? elm.user.id;
  }

  /**
   *
   *
   *
   */
  function onGetUser(elm) {

    return (<Cards.List {...elm.item.user} />);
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
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-width: 1px;
`;

S.FlatList = styled.FlatList.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 20,
  }]
}))`
  flex: 1;
`;

S.SearchResContainer = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding-top: 15px;
  padding-horizontal: 15px;
`;

S.InfoContainer = styled.TouchableOpacity`
  margin-left: 10px;
`;

S.ActionContainer = styled.View`
  margin-left: auto;
`;
