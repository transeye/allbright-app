import React from 'react';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as c from '../constants';
import config from '../../config';
import * as utils from '../utils';
import * as firebase from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';


/**
 *
 *
 *
 */
export default function Groups(props) {

  const [ groups, setGroups ] = React.useState();
  const [ myGroups, setMyGroups ] = React.useState();
  React.useEffect(() => { onGetGroups(); }, []);
  React.useEffect(() => { onGetMyGroups(); }, [groups]);
  const hasGroups = (myGroups && myGroups.length > 0);

  return (
    <S.Container>
      {hasGroups && (
        <React.Fragment>
          <U.Space height={15} />
          <T.H4 style={{marginLeft: 15}}>My Groups</T.H4>
          <S.MyGroupsContainer showsHorizontalScrollIndicator={false} horizontal={true}>
            {myGroups?.map(getMyGroup)}
          </S.MyGroupsContainer>
        </React.Fragment>
      )}
      <S.GroupsContainer>
        <T.H4 style={{marginLeft: 15}}>All Groups</T.H4>
        <U.Space height={10} />
        {groups?.slice(0, 20).map(getGroup)}
      </S.GroupsContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onGetGroups() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_GROUPS);
    if (maybeCache) setGroups(JSON.parse(maybeCache));

    const accessToken = await firebase.getAccessToken();
    const PATH_URL = config.BASE_PATH + '/api/group';
    const opts = { headers: { authorization: `Bearer ${accessToken}` } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setGroups(data);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(c.CACHE_GROUPS, writeCache);
  }

  /**
   *
   *
   *
   */
  async function onGetMyGroups() {

    return;
    if (!groups) return;
    const PATH_URL = config.BASE_PATH + '/api/user';
    const opts = { headers: { JWT: auth.info.JWT } };
    const user = await (await fetch(PATH_URL, opts)).json();
    const store = utils.mapToObjectByKey(groups, 'id');
    const currMyGroups = user.groups?.map(id => store[id]);
    setMyGroups(currMyGroups);
  }

  /**
   *
   *
   *
   */
  function getGroup(elm) {

    const num = (elm.members?.length ?? 0);

    return (
      <S.GroupContainer onPress={onPress} key={elm.id}>
        <S.ImageWrapper>
          <S.Image source={{uri: elm.headerImageUrl}} />
        </S.ImageWrapper>
        <S.GroupInfo>
          <T.CMB>{elm.name}</T.CMB>
          <T.CS opacity={0.7}>
            {num} Members
          </T.CS>
        </S.GroupInfo>
      </S.GroupContainer>
    );

    /**
     *
     *
     *
     */
    function onPress() {
      props.navigation.push('Group', elm);
    }
  }

  /**
   *
   *
   *
   */
  function getMyGroup(elm) {

    return (
      <S.MyGroupContainer onPress={onPress} key={elm.id}>
        <S.ImageWrapper size={120}>
          <S.Image size={120} source={{uri: elm.imageSrc}} />
        </S.ImageWrapper>
        <U.Space height={5} />
        <T.CSB>{elm.name}</T.CSB>
      </S.MyGroupContainer>
    );

    /**
     *
     *
     *
     */
    function onPress() {
      props.navigation.push('Group', elm);
    }
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView`
  flex: 1;
`;

S.MyGroupsContainer = styled.ScrollView`
  margin-top: 10px;
  margin-bottom: 15px;
  padding-left: 15px;
`;

S.MyGroupContainer = styled.TouchableOpacity`
  width: 120px;
  margin-right: 15px;
`;

S.GroupsContainer = styled.View`

`;

S.GroupContainer = styled.TouchableOpacity`
  padding: 0px 15px;
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 10px;
`;

S.ImageWrapper = styled.View`
  width: ${p => (p.size ?? 80)}px;
  height: ${p => (p.size ?? 80)}px;
  border-radius: 4px;
`;

S.GroupInfo = styled.View`
  margin-left: 10px;
`;

S.Image = styled.Image`
  resize-mode: cover;
  width: ${p => p.size ?? 80}px;
  height: ${p => p.size ?? 80}px;
  border-radius: 4px;
`;
