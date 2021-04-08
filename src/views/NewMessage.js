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
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 *
 */
export default function NewMessage(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const TEST_ID = userState.id; // 'c69dc632d5a7524d3541c14634145232';
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ connections, setConnections ] = React.useState();
  const [ text, onChangeText ] = React.useState();
  const [ users, setUsers ] = React.useState();
  const searcher = React.useMemo(getSearcher, [connections]);
  React.useEffect(() => { onInit(); }, []);
  React.useEffect(onSearchChange, [text]);

  return (
    <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BasicHeader {...props} name={'New Message'} />
      <S.SearchContainer>
        <S.SearchInput value={text} onChangeText={onChangeText} />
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
  async function onInit() {

    const maybeCurrAccept = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_ACCEPTED);
    if (maybeCurrAccept) return setConnections(JSON.parse(maybeCurrAccept ?? '[]'));

    const queries = [
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'requesterId' }, value: { stringValue: TEST_ID } } } },
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'receiverId'  }, value: { stringValue: TEST_ID } } } },
    ];

    const data = (await Promise.all(queries.map(query => firebase.query('connections', query)))).flat();
    const ids = data.map(toOtherInfo);
    const PATH_URL = `${config.BASE_ANALYTICS}/query/users`;
    const opts = { method: 'POST', body: JSON.stringify(ids) };
    const usersRaw = await (await fetch(PATH_URL, opts)).json();
    const usersMap = new Map(usersRaw.map(elm => ([elm.id, elm])));
    const connsByState = data.reduce(byStateToUserInfo, {});

    const currAccept = connsByState['ACCEPTED']?.map(toScoreProfile)?.sort(byRank) ?? [];
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_ACCEPTED, JSON.stringify(currAccept));
    setConnections(currAccept);

    /**
     *
     *
     */
    function byRank(a, b) { return b.score - a.score; }

    /**
     *
     *
     */
    function toOtherInfo(elm) {
      if (elm.requesterId === TEST_ID) return elm.receiverId;
      return elm.requesterId;
    }

    /**
     *
     *
     */
    function byStateToUserInfo(acc, elm) {

      const amRequester = elm.requesterId === TEST_ID;
      const otherId = amRequester ? elm.receiverId : elm.requesterId;
      const userInfo = usersMap.get(otherId);

      if(!acc[elm.state]) acc[elm.state] = [];
      const info = {isMe: amRequester, user: userInfo, message: elm.message};
      acc[elm.state].push(info);
      return acc;
    }

    /**
     *
     *
     */
    function toScoreProfile(elm) {

      let score = 0;
      if (elm.isMe) score -= 5;
      if (elm.message) score += 5;
      if (elm.user?.imageSrc) score += 5;
      if (elm.user?.jobCompany) score += 1;
      if (elm.user?.jobIndustry) score += 1;
      if (elm.user?.jobLevel) score += 1;
      if (elm.user?.jobTitle) score += 1;
      return { ...elm, score };
    }
  }

  /**
   *
   *
   *
   */
  function getSearcher() {

    if (!connections) return;
    const maybeName = elm => elm.user.name ?? elm.user.displayName ?? elm.user.email ?? console.log('elm', elm);
    return new Searcher(connections, {keySelector: maybeName, threshold: 0.5});
  }

  /**
   *
   *
   *
   */
  function getSearchRes() {

    if (!connections) return null;
    if (!users) return connections?.map(getUser);
    if (!users.length) return null;
    return users.map(getUser);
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
    setTimeout(() => setUsers(data.map(elm => elm.item)), 1);
  }

  /**
   *
   *
   *
   */
  function getUser(elm) {

    const { jobTitle, jobCompany } = elm.user;
    const desc = [jobTitle, jobCompany].filter(e => e).join(' - ');
    const name = elm.user.displayName ?? elm.user.name;
    const id = elm.user.uid ?? elm.user.id;
    const onPress = () => props.navigation.push('ChatPane', {users: [elm.user]});

    return (
      <S.InnerContainer key={id} onPress={onPress}>
        <ImageInitials size={'big'} {...elm.user} />
        <S.InfoContainer>
          <T.H4>{name}</T.H4>
          {!!desc && <T.CS>{u.trimStr(desc, 40)}</T.CS>}
        </S.InfoContainer>
      </S.InnerContainer>
    );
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
