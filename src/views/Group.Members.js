import React from 'react';
import * as Recoil from 'recoil';
import RN, { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
export default function GroupMembers(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ baseUsers, setBaseUsers ] = React.useState();
  const [ connsId, setConnsIds ] = React.useState();
  const [ searchText, onChangeText ] = React.useState();
  const [ searchRes, setSearchRes ] = React.useState();
  React.useEffect(() => { onInit(); }, []);
  React.useEffect(onSearchChange, [searchText]);

  return (
    <S.Container>
      <BasicHeader name={'Members'} />
      <S.SearchInput
        onChangeText={onChangeText}
        value={searchText}
      />
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    if (isLoading) return <ActivityIndicator />;
    if (!searchText) return baseUsers.slice(0, 15).map(getSearchRes);
    if (searchRes?.length) return searchRes.map(getSearchRes);
    return null;
  }

  /**
   *
   *
   *
   */
  async function onInit() {

    var maybeConnsId = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_IDS);
    if (maybeConnsId) maybeConnsId = JSON.parse(maybeConnsId);
    const PATH_URL = `${config.BASE_ANALYTICS}/topUsers`;
    const topUsers = await (await fetch(PATH_URL)).json();
    // console.log(`topUsers`, JSON.stringify(topUsers, null, 2));

    RN.unstable_batchedUpdates(() => {
      setBaseUsers(topUsers);
      setConnsIds(maybeConnsId ?? {});
      setIsLoading(false);
    });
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

    if (!searchText || searchText.length < 3) return;
    setIsLoading(true);
    const id = setTimeout(async () => {
      const url = `${config.BASE_ANALYTICS}/user?search=${searchText}`;
      const data = await (await fetch(url)).json();
      RN.unstable_batchedUpdates(() => {
        setSearchRes(data.slice(0, 20).map(elm => elm.item));
        setIsLoading(false);
      });
    }, 100);

    return () => { clearTimeout(id); setIsLoading(false); };
  }


  /**
   *
   *
   *
   */
  function getSearchRes(elm) {

    const { jobTitle, jobCompany } = elm;
    const desc = [jobTitle, jobCompany].filter(e => e).join(' - ');
    const name = elm.displayName ?? elm.name;
    const id = elm.uid ?? elm.id;
    const onPressMes = () => nav.navigate('ChatPane', {users: [elm]});
    const onPressInfo = () => nav.navigate('Profile', elm);

    return (
      <S.SearchResContainer key={id}>
        <ImageInitials size={'big'} {...elm} />
        <S.InfoContainer onPress={onPressInfo}>
          <T.H4>{name}</T.H4>
          {!!desc && <T.CS>{u.trimStr(desc, 40)}</T.CS>}
        </S.InfoContainer>
        <S.ActionContainer>
          {getInnerAction()}
        </S.ActionContainer>
      </S.SearchResContainer>
    );

    /**
     *
     *
     *
     */
    function getInnerAction() {

      const { state, isMe } = connsId[id] ?? {};

      if (state === 'ACCEPTED') {
        return (
          <TinyButton onPress={onPressMes}>
            MESSAGE
          </TinyButton>
        );
      }

      if (state === 'PENDING' && isMe) {
        return (
          <TinyButton onPress={onPressMes}>
            REQUESTED
          </TinyButton>
        );
      };

      if (state === 'PENDING' && !isMe) {
        return (
          <TinyButton style={{backgroundColor: 'rgb(6, 189, 182)'}} onPress={onPressMes}>
            ACCEPT
          </TinyButton>
        );
      }

      if (state === 'REJECTED') return null;

      return (
        <TinyButton>
          <I.Profile />
        </TinyButton>
      );
    }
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

S.ScrollView = styled.ScrollView.attrs(p => ({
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
