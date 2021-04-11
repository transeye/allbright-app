import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Nav from '@react-navigation/native';
import * as stream from 'getstream';
import * as R from 'ramda';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

import config from '../../config';
import * as c from '../constants';
import * as T from '../components/Typography'
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
dayjs.extend(relativeTime);


/**
 *
 *
 *
 */
const COLORS = {
  'like': 'rgba(230, 0, 70, 0.95)',
  'comment': 'rgba(45, 210, 82, 0.95)',
  'reply': 'rgba(90, 90, 90, 0.95)',
};


/**
 *
 *
 *
 */
export default function Notifications(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ store, setStore ] = React.useState([]);
  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Notifications'} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        {store?.map(elm => <Notification key={elm.id} {...elm} />)}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onMountUpdate() {

    const tokenFeed = await AsyncStorage.getItem(c.FEED_TOKEN);
    const maybeCache = await AsyncStorage.getItem(c.CACHE_NOTIFICATIONS);
    if (maybeCache) setStore(JSON.parse(maybeCache));

    const client = stream.connect(config.STREAM_PUBLIC, tokenFeed, config.STREAM_APP_ID);
    const params = { limit: 20, mark_seen: true };
    const data = await client.feed('notification', userState.id).get(params);
    setStore(data?.results);

    const writeCache = JSON.stringify(data?.results);
    await AsyncStorage.setItem(c.CACHE_NOTIFICATIONS, writeCache);
  }
}


/**
 *
 *
 *
 */
export function Notification(props) {

  const navigation = Nav.useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const [ isRead, setIsRead ] = React.useState(props.is_read);
  const ago = dayjs(props.updated_at).fromNow();
  const actor = R.head(props.activities)?.actor.data;

  return (
    <S.InnerContainer key={props.id} onPress={onPress}>
      <S.ImageContainer>
        <ImageInitials size={'xl'} {...actor} />
        <S.Cirlce background={COLORS[props.verb]} />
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

  /**
   *
   *
   *
   */
  async function onPress() {

    const currId = props.id.split(':').pop();
    navigation.push('Activity', {id: currId});
    const { STREAM_TOKEN, STREAM_KEY, STREAM_APP, USER } = auth.info;
    const client = stream.connect(STREAM_KEY, STREAM_TOKEN, STREAM_APP);
    const ref = client.feed('notification', USER.id);
    const res = await ref.get({mark_read: [props.id]});
    setIsRead(true);
  }

  /**
   *
   *
   *
   */
  function getSummary() {

    const { activity_count, actor_count } = props;
    const { object } = R.head(props.activities);
    const preview = object[object.verb].replace(/\n/g, ' ');
    const actors = props.activities.map(elm => elm.actor.data);
    const [ name, ...others ] = R.pluck('name', actors);

    const isLike = (props.verb === 'like');
    const isComment = (props.verb === 'comment');
    const isReply = (props.verb === 'reply');
    const isMention = (props.verb === 'mention');
    const isOne = (activity_count === 1);
    const isTwo = (activity_count === 2);

    if (isLike) {
      // verb "like" notifications
      if (isOne) return <><TT.TB>{name}</TT.TB> likes your post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> liked your post: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} liked your post: "{preview}"</>;
    }

    if (isComment) {
      // verb "comment" notifications
      if (isOne) return <><TT.TB>{name}</TT.TB> commented on your post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> commented on your post: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} commented your post: "{preview}"</>;
    }

    if (isReply) {
      if (isOne) return <><TT.TB>{name}</TT.TB> replied to your comment: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> replied to your comment: "{preview}"</>;
      return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} commented your post: "{preview}"</>;
    }

    if (isMention) {
      if (isOne) return <><TT.TB>{name}</TT.TB> mentioned you in their post: "{preview}"</>;
      if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> mentioned you: "{preview}"</>;
    }

    if (isOne) return <><TT.TB>{name}</TT.TB> did {props.verb}.</>;
    if (isTwo) return <><TT.TB>{name}</TT.TB> and <TT.TB>{others[0]}</TT.TB> did {props.verb}.</>
    return <><TT.TB>{name}</TT.TB> and other {activity_count - 1} {props.verb}.</>;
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
  top: 35px;
  right: -5px;
  width: 26px;
  height: 26px;
  border-radius: 14px;
  z-index: 1;
  background: ${props => props.background};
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

/**
 *
 *
 *
 */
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
