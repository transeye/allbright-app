import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {RefreshControl} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import analytics from '@react-native-firebase/analytics';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as s from '../utils/stream';
import * as A from '../atoms';
import * as H from '../utils/hooks';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import WhatsYourMind from '../components/WhatsYourMind';
import {Placeholders} from '../components/ActivityLoading';
import {BasicHeader} from '../components/Header';
import Activity from '../components/Activity';


export default function Group(props) {
  const params = props.route.params;

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [isBtnLoading, setIsBtnLoading] = React.useState(false);
  const [ group, setGroup ] = React.useState(params.groupId ? {} : params);
  React.useEffect(() => { onGetGroup(); }, [params.groupId]);
  const {isLoading, onRefresh, store} = H.useStreamFeed('public', params.groupId || params.id);
  const isMember = userState?.groups?.includes(params.groupId || params.id);

  return (
    <S.Container>
      <BasicHeader noBorder={true} name={group?.name} />
      <S.ScrollView refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} />}>
        <S.InnerInfo>
          <S.Image source={{uri: group?.imageSrc ?? group?.headerImageUrl}} />
          <T.H3>{group?.name}</T.H3>
          <U.Space height={10} />
          <T.CM>{group?.description}</T.CM>
          <U.Space height={20} />
          {getButtonAction()}
        </S.InnerInfo>
        <WhatsYourMind
          postingTo={`Posting to ${group?.name}`}
          toFeed={'public:' + group?.id}
        />
        {!isLoading && isMember ? store?.results?.reduce(getSingleFeed, []) : <Placeholders />}
      </S.ScrollView>
    </S.Container>
  );

  async function onGetGroup() {
    if (!params.groupId) {return;}

    const byCustom = (a, b) => Number(b.order ?? 0) - Number(a.order ?? 0);
    const byDelete = elm => !elm?.deleted;
    const isPrivate = elm => elm.members.includes(userState.id) || !elm.isPrivate;

    try {
      const rawData = await f.list('groups');
      const data = rawData.filter(byDelete).filter(isPrivate).sort(byCustom);
      const groupData = data?.find(({id})=> { return id === params.groupId; });
      console.log(groupData.headerImageUrl);
      setGroup(groupData);

    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }

  }


  function getSingleFeed(acc, elm, idx) {

    // if (idx > 0 && idx % 2 === 0) {
    //   acc.push(<FeedCarousel key={idx} />);
    // }

    const subProps = {key: elm.id, isShort: true, ...elm, channelId: group.id};
    acc.push(<Activity {...subProps} />);
    return acc;
 }


  function getButtonAction() {

    if (isMember) {
      return (
        <S.ButtonContainer>
          <Button
            isLoading={isBtnLoading}
            style={{flex: 1}}
            isSecondary={true}
            onPress={onLeave}
            name={'Leave'}
          />
          <U.Space width={10} />
          <Button onPress={onViewMembers} style={{flex: 1}}>
            <T.C color={'white'}>View members</T.C>
            <U.Space width={5} />
            <I.Connect color={'white'} />
          </Button>
        </S.ButtonContainer>
      );
    }


    return (
      <Button
        isLoading={isBtnLoading}
        style={{flex: 1}}
        isSecondary={true}
        onPress={onJoin}
        name={'JOIN'}
      />
    );
  }


  function onViewMembers() {

    const opts = {...props.route.params};
    nav.navigate('Group.Members', opts);
  }


  async function onJoin() {

    const updateToGroups = {
      update: {name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/groups/${group.id}`},
      updateMask: {fieldPaths: []},
      currentDocument: {exists: true},
      updateTransforms: [{
        fieldPath: 'members',
        appendMissingElements: {
          values: [{stringValue: userState.id}],
       },
     }],
   };

    const updateToUser = {
      update: {name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/users/${userState.id}`},
      updateMask: {fieldPaths: []},
      currentDocument: {exists: true},
      updateTransforms: [{
        fieldPath: 'groups',
        appendMissingElements: {
          values: [{stringValue: group.id}],
       },
     }],
   };

    setIsBtnLoading(true);
    await f.commit([updateToGroups, updateToUser]);
    const currUserState =  await f.get('users', userState.id);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUserState));
    setUserState(currUserState);

    const client = await s.connect();
    const userNotificationFeed = client?.feed('notification', userState.id);
    await userNotificationFeed.follow('public', group?.id, {limit: 0});

    await analytics().logEvent('Connect', {
      action: 'New Group member',
      label: 'New Member in ' + group.name,
    });

    setIsBtnLoading(false);
 }


  async function onLeave() {

    const updateToGroups = {
      update: {name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/groups/${group.id}`},
      updateMask: {fieldPaths: []},
      currentDocument: {exists: true},
      updateTransforms: [{
        fieldPath: 'members',
        removeAllFromArray: {
          values: [{stringValue: userState.id}],
       },
     }],
   };

    const updateToUser = {
      update: {name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/users/${userState.id}`},
      updateMask: {fieldPaths: []},
      currentDocument: {exists: true},
      updateTransforms: [{
        fieldPath: 'groups',
        removeAllFromArray: {
          values: [{stringValue: group.id}],
       },
     }],
   };

    setIsBtnLoading(true);
    await f.commit([updateToGroups, updateToUser]);
    const currUserState = await f.get('users', userState.id);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUserState));
    setUserState(currUserState);

    const client = await s.connect();
    const userNotificationFeed = client?.feed('notification', userState.id);
    await userNotificationFeed.unfollow('public', group?.id);

    await analytics().logEvent('Connect', {
      action: 'Group member Leave',
      label: 'Member left ' + group.name,
    });

    setIsBtnLoading(false);
 }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;

S.InnerInfo = styled.View`
  display: flex;
  align-items: center;
  padding: 0px 15px;
  padding-bottom: 20px;
  background: ${p => p.theme.bg.primo};
`;

S.ButtonContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.Button = styled(Button)`

`;

S.Image = styled(FastImage)`
  width: 132px;
  height: 132px;
  border-radius: 4px;
  margin-bottom: 15px;
`;



const II = {};

II.Lock = styled(I.Lock)`
  margin-top: -5px;
`;
