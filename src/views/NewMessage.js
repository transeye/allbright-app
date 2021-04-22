import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Searcher } from 'fast-fuzzy';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import * as Cards from '../components/Cards';


/**
 *
 *
 *
 *
 */
export default function NewMessage(props) {

  const { contents: connIds } = Recoil.useRecoilValueLoadable(Atoms.connIds);
  const ids = React.useMemo(getConnAccept, [connIds]);
  const users = H.useGetInfoUsers(ids);
  const searcher = React.useMemo(getSearcher, [users]);
  const [ searchRes, setSearchRes ] = React.useState();
  const [ text, setText ] = React.useState();
  React.useEffect(onSearchChange, [text]);

  return (
    <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BasicHeader {...props} name={'New Message'} />
      <S.SearchContainer>
        <S.SearchInput
          value={text}
          onChangeText={setText}
        />
      </S.SearchContainer>
      <S.ScrollView showsVerticalScrollIndicator={false}>
        {getSearchRes()}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getConnAccept() {
    if (connIds.then) return; // still loading
    const currIds = u.filterToArray(connIds, (key, elm) => elm?.state === 'ACCEPTED');
    return R.pluck('key', currIds);
  }

  /**
   *
   *
   *
   */
  function getSearcher() {

    if (!users) return;
    const maybeName = elm => elm.user.name ?? elm.user.displayName ?? elm.user.email ?? '';
    return new Searcher(users, {keySelector: maybeName, threshold: 0.5});
  }

  /**
   *
   *
   *
   */
  function getSearchRes() {

    if (!users) return <S.ActivityIndicator />;
    if (!text) return users?.map(getUser);
    return searchRes?.map(getUser);
  }

  /**
   *
   *  {
   *    item: {
   *      name: 'Berta Maso',
   *      id: 30753,
   *      profileImageUrl: null,
   *      jobTitle: null,
   *      jobLevel: null,
   *      jobIndustry: 'Business Consulting and Management',
   *      jobCompany: null,
   *      createdAt: '2020-06-19T15:49:20.774Z',
   *      lastActiveAt: '2020-11-01T00:00:00.000Z',
   *      country: 'UK'
   *    },
   *    original: 'Berta Maso',
   *    key: 'berta maso',
   *    score: 0.66,
   *    match: { index: 0, length: 4 }
   *  }
   *
   */
  function onSearchChange() {

    if (!searcher) return;
    const data = searcher.search(text, {returnMatchData: true});
    setTimeout(() => setSearchRes(data.map(elm => elm.item)), 1);
  }

  /**
   *
   *
   *
   */
  function getUser(elm) {

    const id = elm.user.uid ?? elm.user.id;
    return (<Cards.List key={id} {...elm.user} />);
  }
}


/**
 *
 *
 *
 *
 */
const S = {};

S.Container = styled.KeyboardAvoidingView`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`
  flex: 1;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 10px;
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
  placeholder: 'Search Connections...',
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

S.InnerContainer = styled.TouchableOpacity`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding: 5px 15px;
  padding-top: 15px;
  /* background: red; */
`;

S.InfoContainer = styled.View`
  margin-left: 10px;
`;
