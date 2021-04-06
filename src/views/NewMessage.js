import React from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator, Platform } from 'react-native';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as utils from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 *
 */
export default function NewMessage(props) {

  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ text, onChangeText ] = React.useState();
  const [ users, setUsers ] = React.useState();
  React.useEffect(onSearchChange, [text]);

  return (
    <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BasicHeader {...props} name={'New Message'} />
      <S.SearchContainer>
        <S.SearchInput
          value={text}
          onChangeText={onChangeText}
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
  function getSearchRes() {

    if (isLoading) {
      return (
        <React.Fragment>
          <U.Space height={20} />
          <ActivityIndicator />
        </React.Fragment>
      );
    }

    if (!users) return null;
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

    if (!text || text.length < 3) return;
    setIsLoading(true);
    const id = setTimeout(async () => {
      const url = config.BASE_ANALYTICS + '/user?search=' + text;
      const data = await (await fetch(url)).json();
      setUsers(data.slice(0, 20));
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(id);
  }

  /**
   *
   *
   *
   */
  function getUser(elm) {

    const { jobTitle, jobCompany } = elm.item;
    const desc = [jobTitle, jobCompany].filter(e => e).join(' - ');
    const name = elm.item.displayName ?? elm.item.name;
    const id = elm.item.uid ?? elm.item.id;
    const onPress = () => props.navigation.push('ChatPane', {users: [elm.item]});

    return (
      <S.InnerContainer key={id} onPress={onPress}>
        <ImageInitials size={'big'} {...elm.item} />
        <S.InfoContainer>
          <T.H4>{name}</T.H4>
          {!!desc && <T.CS>{utils.trimStr(desc, 40)}</T.CS>}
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
