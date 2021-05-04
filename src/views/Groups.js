import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import * as c from '../constants';
import config from '../../config';
import * as utils from '../utils';
import * as firebase from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 */
const SIZE = 160;


/**
 *
 *
 *
 */
export default function Groups(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ groups, setGroups ] = React.useState();
  React.useEffect(() => { onGetGroups(); }, []);
  const hasGroups = (userState.groups && userState.groups.length > 0);

  return (
    <S.Container>
      {hasGroups && (
        <React.Fragment>
          <U.Space height={15} />
          <T.H4 style={{marginLeft: 15}}>
            My Groups ({userState?.groups?.length})
          </T.H4>
          <S.MyGroupsContainer>
            {groups && userState?.groups?.map(getMyGroup)}
          </S.MyGroupsContainer>
        </React.Fragment>
      )}
      <S.GroupsContainer>
        {hasGroups && <T.H4 style={{marginLeft: 15}}>All Groups</T.H4>}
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

    const byCustom = (a, b) => Number(b.order ?? 0) - Number(a.order ?? 0);
    const byDelete = elm => !elm?.deleted;
    const isPrivate = elm => elm.members.includes(userState.id) || !elm.isPrivate;

    const maybeCache = await AsyncStorage.getItem(c.CACHE_GROUPS);
    if (maybeCache) setGroups(JSON.parse(maybeCache));

    const rawData = await firebase.list('groups');
    const data = rawData.filter(byDelete).filter(isPrivate).sort(byCustom);
    setGroups(data);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(c.CACHE_GROUPS, writeCache);
  }

  /**
   *
   *
   *
   */
  function onGetMyGroups() {

    if (!groups) return;
    const store = utils.mapToObjectByKey(groups, 'id');
    return userState.groups?.map(id => store[id]);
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
          {/* <T.CS opacity={0.7}>{num} Members</T.CS> */}
          <T.CS numberOfLines={2} opacity={0.7}>{elm.description}</T.CS>
          {elm.isPrivate && <S.PrivateBtn isTertiary={true} name={'PRIVATE'} />}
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
  function getMyGroup(currGroupId) {

    const byId = e => e.id === currGroupId;
    const elm = groups.find(byId);
    if (!elm) return null;

    return (
      <S.MyGroupContainer width={SIZE} onPress={onPress} key={elm?.id}>
        <S.ImageWrapper size={SIZE}>
          <S.Image size={SIZE} source={{uri: elm?.headerImageUrl}} />
        </S.ImageWrapper>
        <U.Space height={5} />
        <T.CSB>{elm?.name}</T.CSB>
      </S.MyGroupContainer>
    );å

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

S.Container = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;

S.MyGroupsContainer = styled.ScrollView.attrs(p => ({
  showsHorizontalScrollIndicator: false,
  horizontal: true,
}))`
  margin-top: 10px;
  margin-bottom: 15px;
  padding-left: 15px;
`;

S.MyGroupContainer = styled.TouchableOpacity`
  width: ${SIZE}px;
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
  flex: 1;
  margin-left: 10px;
`;

S.Image = styled(FastImage)`
  resize-mode: cover;
  width: ${p => p.size ?? 80}px;
  height: ${p => p.size ?? 80}px;
  border-radius: 4px;
`;

S.PrivateBtn = styled(Button)`
  width: 80px;
  height: 22px;
  margin: 5px 0px;
  background: ${p => p.theme.isDark ? 'rgb(173, 137, 24)' : 'rgb(255, 220, 113)'};
`;
