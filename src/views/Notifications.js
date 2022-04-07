import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as Nav from '@react-navigation/native';
import * as stream from 'getstream';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

import config from '../../config';
import * as c from '../constants';
import * as s from '../utils/stream';
import * as A from '../atoms';
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import ImageInitials from '../components/ImageInitials';



dayjs.extend(relativeTime);



const NOTCH = DeviceInfo.hasNotch();



const COLORS = {
  'like': 'rgba(230, 0, 70, 0.95)',
  'comm': 'rgba(45, 210, 82, 0.95)',
  'reply': 'rgba(90, 90, 90, 0.95)',
};



export default function Notifications(props) {

  const opts = { mark_seen: true };
  const userState = Recoil.useRecoilValue(A.userState);
  const { isLoading, store } = H.useStreamFeed('notification', userState.id, opts);

  return (
    <S.Container>
      <BasicHeader name={'Notifications'} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        {getInnerContent()}
      </S.ScrollView>
    </S.Container>
  );


  function getInnerContent() {

    if (isLoading) return (<S.ActivityIndicator />);

    if (R.isEmpty(store?.results))
      return (
        <S.EmptyContainer>
          <U.Space height={20} />
          <T.CM>No notifications.</T.CM>
        </S.EmptyContainer>
      );


    return store?.results?.map(elm => <Notification key={elm.id} {...elm} />);
  }
}



export function Notification(props) {

  const nav = Nav.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ isRead, setIsRead ] = React.useState(props.is_read);
  const ago = dayjs(props.updated_at).fromNow();
  const actor = R.head(props.activities)?.actor.data;
  const [ currId, feedId ] = React.useMemo(getActivity, []);
  const isLike = (props.verb === 'like');
  const isComm = (props.verb === 'comm');
  const isRepl = (props.verb === 'reply');
  const isMent = (props.verb === 'mention');
  const isPost = (props.verb === 'post');

  return (
    <S.InnerContainer key={props.id} onPress={onPress}>
      <S.ImageContainer>
        <ImageInitials size={'xl'} {...actor} />
        <S.Cirlce>{getActionIcon()}</S.Cirlce>
      </S.ImageContainer>
      <S.InfoContainer>
        <TT.T numberOfLines={3}>
          {getSummary()}
        </TT.T>
        <TT.Time isRead={isRead}>
          {ago}
        </TT.Time>
      </S.InfoContainer>
      <S.UnreadContainer>
        {!isRead && <S.Unread />}
      </S.UnreadContainer>
    </S.InnerContainer>
  );


  function getActionIcon() {

    if (isLike) return <I.HeartActive size={14} />;
    if (isComm) return <I.Comm size={16} />;
    if (isRepl) return <I.Comm size={16} />;
    if (isPost) return <I.Comm size={16} />;
    return null;
  }


  async function onPress() {
    try {
      if (isPost){
        nav.push('Group', {groupId: feedId});
      } else {
        nav.push('Activity', {id: currId});
      }
      const client = await s.connect();
      const ref = client.feed('notification', userState.id);
      const res = await ref.get({mark_read: [props.id]});
      setIsRead(true);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getActivity() {

    const ids = props.activities.map(elm => elm?.object?.id || elm?.id);
    const feeds = props.activities.map(elm => elm?.object?.origin || elm?.origin);
    return [ ids[0], feeds[0]?.replace('public:', '') ];
  }


  function getSummary() {

    const { activity_count, actor_count } = props;
    const { object } = R.head(props.activities);
    const preview = object[object.verb]?.replace(/\n/g, ' ') || props?.activities[0]?.post;
    const actors = props.activities.map(elm => elm.actor.data);
    const [ name, ...others ] = R.pluck('name', actors);
    const isOne = (activity_count === 1);
    const isTwo = (activity_count === 2);
    const groupName = props.activities[0].feed_name || 'your group';

    if (isLike) {
      // verb "like" notifications
      if (isOne) return <><TT.TB>{name}</TT.TB> likes your post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> liked your post: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} liked your post: "{preview}"</>;
    }

    if (isComm) {
      // verb "comment" notifications
      if (isOne) return <><TT.TB>{name}</TT.TB> commented on your post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> commented on your post: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} commented your post: "{preview}"</>;
    }

    if (isRepl) {
      if (isOne) return <><TT.TB>{name}</TT.TB> replied to your comment: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> replied to your comment: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} commented your post: "{preview}"</>;
    }

    if (isMent) {
      if (isOne) return <><TT.TB>{name}</TT.TB> mentioned you in their post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> mentioned you: "{preview}"</>;
    }

    if(isPost) {
      return <><TT.TB>{name}</TT.TB> posted in {groupName}: "{preview}"</>;
    }

    // return null;
    if (isOne) return <><TT.TB>{name}</TT.TB> did {props.verb}.</>;
    if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> did {props.verb}.</>;
    return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} {props.verb}.</>;
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 20px;
`;

S.EmptyContainer = styled.View`
  display: flex;
  align-items: center;
  padding-top: 50px;
`;

S.ScrollView = styled.ScrollView`
  flex: 1;
`;

S.InnerContainer = styled.TouchableOpacity`
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  justify-content: flex-start;
  padding: 10px 10px;
  width: 100%;
`;

S.ImageContainer = styled.View`
  position: relative;
  margin-right: 10px;
`;

S.Cirlce = styled.View`
  position: absolute;
  top: 30px;
  right: -5px;
  width: 30px;
  height: 30px;
  border-radius: 20px;
  z-index: 1;
  background: ${p => p.theme.bg.primo};
  border: 1px solid ${p => p.theme.bg.due};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding-top: ${NOTCH ? 3 : 0}px;
  padding-left: ${NOTCH ? 1 : 0}px;
`;

S.InfoContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-right: 10px;
`;

S.UnreadContainer = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
`;

S.Unread = styled.View`
  width: 16px;
  height: 16px;
  border-radius: 9px;
  background: rgb(250, 125, 0);
`;

S.B = styled.Text`
  color: black;
`;


const TT = {};

TT.Time = styled.Text`
  font-family: 'HK Grotesk';
  font-weight: normal;
  font-size: 12px;
  color: ${p => p.theme.txt.primo};
`;

TT.T = styled.Text`
  font-family: 'HK Grotesk';
  font-weight: normal;
  font-size: 15px;
  color: ${p => p.theme.txt.primo};
`;

TT.TB = styled.Text`
  font-family: 'HK Grotesk';
  font-weight: bold;
  font-size: 15px;
  color: ${p => p.theme.txt.primo};
`;
