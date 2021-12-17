import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions } from 'react-native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';

import * as h from '../utils/hooks';
import * as A from '../atoms';
import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import Image from './Image';
import ActivityHeader from './ActivityHeader';
import ActivityComment from './ActivityComment';
import RichText from './RichText';


const {width: WIDTH} = Dimensions.get('window');


export default function Activity(props) {

  const nav = Navi.useNavigation();
  const currAtom = A.onActivityWithId(props.id);
  const userState = Recoil.useRecoilValue(A.userState);
  const [activity, setActivity] = Recoil.useRecoilState(currAtom);
  React.useEffect(() => { setActivity(props); }, []);
  const {client} = h.useStreamFeed('public', props.channelId || 'base');
  const likes = activity?.latest_reactions?.like;
  const count = React.useMemo(getSummary, [activity]);
  const hasMe = React.useMemo(checkHasMe, [activity]);
  //const hasSummary = !!(count.like ?? count.comm);
  const urls = activity?.assets?.map((elm) => elm.url);

  return (
    <S.Container
      activeOpacity={props.noLink ? 1 : 0.8}
      onPress={onPressActivity}>
      <ActivityHeader {...activity} />
      <S.InnerContainer>
        <RichText {...activity} />
        <U.Space height={10} />
        {urls && getImages()}
        <U.Space height={10} />
        {/* {hasSummary && getReactionSummary()} */}
        <S.ActionContainer isShort={props.isShort}>
          <S.IconWrapper onPress={onPressLike}>
            <I.Heart isActive={hasMe} style={SS.mrg} />
            {count.like && <T.CMB>{count.like}</T.CMB>}
          </S.IconWrapper>
          <S.IconWrapper onPress={onPressActivity}>
            <I.Write style={SS.mrg} />
            {count.comm && <T.CMB>{count.comm}</T.CMB>}
          </S.IconWrapper>
        </S.ActionContainer>
        {props.isShort || (
          <ActivityComment id={activity.id} setCurrReply={props.setCurrReply} />
        )}
      </S.InnerContainer>
    </S.Container>
  );


  function getImages() {

    const [one, two, tre] = urls;
    const num = urls.length;

    if (num === 1)
      return <Image uri={one} />;


    if (num === 2)
      return (
        <S.ImagesContainer >
          <Image style={SS.due} resizeMode={'cover'} uri={one} />
          <Image style={SS.due} resizeMode={'cover'} uri={two} />
        </S.ImagesContainer>
      );


    if (num === 3)
      return (
        <React.Fragment>
          <Image style={SS.one} resizeMode={'cover'} uri={one} />
          <U.Space height={5} />
          <S.ImagesContainer>
            <Image style={SS.due} resizeMode={'cover'} uri={two} />
            <Image style={SS.due} resizeMode={'cover'} uri={tre} />
          </S.ImagesContainer>
        </React.Fragment>
      );


    return null;
  }


  function getReactionSummary() {

    return (
      <S.ReactionSummary>
        {count.like && (
          <S.View style={{ marginRight: 'auto' }}>
            <I.HeartActive width={15} height={15} />
            <U.Space width={5} />
            <T.Y>{getLikeText()}</T.Y>
          </S.View>
        )}
        {count.comm && (
          <S.View style={{ marginLeft: 'auto' }}>
            <T.Y>{count.comm} comments</T.Y>
          </S.View>
        )}
      </S.ReactionSummary>
    );
  }


  function getLikeText() {

    const byNotMe = e => e.user_id !== userState.id;

    if (hasMe && count?.like === 1) return 'You';
    const [currLike] = likes.filter(byNotMe);
    const currUser = currLike?.user?.data;
    const first = currUser?.firstName;
    const last = currUser?.lastName?.length > 20 ? '' : currUser?.lastName;
    const fullName = (first + ' ' + last).trim();
    if (count?.like === 1) return fullName;

    if (hasMe && count?.like == 2) return `You and ${fullName}`;
    if (hasMe && count?.like >= 3) return `You, ${fullName} and ${count?.like - 2} others`;
    return `${fullName} and ${count?.like - 1} others`;
  }


  function getSummary() {
    const like = Math.max(activity?.reaction_counts?.like || 0) || undefined;
    const comm = Math.max(activity?.reaction_counts?.comm || 0) || undefined;
    return {like, comm};
  }


  function checkHasMe() {

    if (!likes) return false;
    const ids = likes.map((elm) => elm?.user?.id);
    return ids.includes(userState.id);
  }


  async function onPressLike() {
    try {
      if (hasMe) {
        const isMe = (elm) => elm.user_id === userState.id;
        const [reaction] = likes.filter(isMe);
        await client.reactions.delete(reaction.id);
      } else {
        const targetFeeds = ['notification:' + activity.actor.id];
        const args = ['like', activity.id, null, {targetFeeds}];
        await client.reactions.add(...args);
      }
      const activityData = await getActivity();
      const data = activityData.results[0];
      const newActivity = {
        ...data,
        channelId: props.channelId,
        actor: activity.actor,
      };

      await analytics().logEvent('Engagement', {
        action: 'Click Like',
        label: 'Reply a Post / Comment in ' + activity.id,
      });

      return setActivity(newActivity);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function onPressActivity() {
    if (props.noLink) return;
    nav.push('Activity', activity);
  }


  async function getActivity() {

    const reactions = {
      own: true,
      counts: true,
      recent: true,
    };

    const opts = {
      enrich: true,
      id_gte: activity.id,
      id_lte: activity.id,
      reactions,
    };

    return await client.feed('public', activity.channelId || 'base').get(opts);
  }
}


const SS = StyleSheet.create({
  mrg: {marginRight: 5},
  one: {height: 150, borderRadius: 5, marginHorizontal: 3},
  due: {width: (WIDTH / 2) - 5, height: 150, borderRadius: 4},
});


const S = {};

S.Container = styled.TouchableOpacity`
  background: ${p => p.theme.bg.primo};
  margin-bottom: 10px;
`;

S.InnerContainer = styled.View`

`;

S.ImagesContainer = styled.View`
  display: flex;
  flex-direction: row;
  /* justify-content: space-between; */
  justify-content: space-around;
`;

S.ReactionSummary = styled.View`
  display: flex;
  flex-direction: row;
  padding: 0px 15px;
  padding-bottom: 10px;
`;

S.View = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.ActionContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-top-width: 0.5px;
  border-color: ${(p) => p.theme.bg.due};
  ${(props) => props.isShort || 'border-bottom-width: 0.5px;'}
`;

S.IconWrapper = styled.TouchableOpacity`
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 8px 0px;
`;
