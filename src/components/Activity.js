import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions } from 'react-native';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import * as s from '../utils/stream';
import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import Image from './Image';
import * as Atoms from '../atoms';
import ActivityHeader from './ActivityHeader';
import ActivityComment from './ActivityComment';
import RichText from './RichText';
import * as AuthContext from './AuthContext';


/**
 *
 *
 *
 */
const { width: WIDTH } = Dimensions.get('window');


/**
 *
 *
 *
 *
 */
export default function Activity(props) {

  const nav = Navi.useNavigation();
  const rawComms = props.latest_reactions?.comm;
  const rawLikes = props.latest_reactions?.like;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ likes, setLikes ] = React.useState(props.latest_reactions?.like);
  React.useEffect(() => { setLikes(rawLikes); }, [rawLikes]);
  const count = React.useMemo(getSummary, [rawLikes, rawComms]);
  const hasMe = React.useMemo(checkHasMe, [rawLikes, rawComms]);
  const hasSummary = !!(count.like ?? count.comm);
  const dataObj = JSON.parse(props?.object ?? '{}');
  const urls = props?.assets?.map(elm => elm.url);

  return (
    <S.Container activeOpacity={props.noLink ? 1 : 0.8} onPress={onPressActivity}>
      <ActivityHeader {...props} />
      <S.InnerContainer>
        <RichText {...props} />
        <U.Space height={10} />
        {urls && getImages()}
        <U.Space height={10} />
        {hasSummary && getReactionSummary()}
        <S.ActionContainer isShort={props.isShort}>
          <S.IconWrapper onPress={onPressLike}>
            {hasMe ? <I.HeartActive style={{marginRight: 5}} /> : <I.Heart style={{marginRight: 5}} />}
            {count.like && <T.CMB>{count.like}</T.CMB>}
          </S.IconWrapper>
          <S.IconWrapper onPress={() => nav.push('Activity', props)}>
            <I.Write style={{marginRight: 5}} />
            {count.comm && <T.CMB>{count.comm}</T.CMB>}
          </S.IconWrapper>
        </S.ActionContainer>
        {props.isShort || <ActivityComment {...props} />}
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getImages() {

    const [ one, two, tre, ...rest ] = urls;
    const num = urls.length;

    if (num === 1) {
      return (<Image uri={one} />);
    }

    if (num === 2) {
      return (
        <S.ImagesContainer >
          <Image style={SS.due} resizeMode={'cover'} uri={one} />
          <Image style={SS.due} resizeMode={'cover'} uri={two} />
        </S.ImagesContainer>
      );
    }

    if (num === 3) {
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
    }

    return null;
  }

  /**
   *
   *
   *
   */
  function getReactionSummary() {

    return (
      <S.ReactionSummary>
        {count.like && (
          <S.View style={{marginRight: 'auto'}}>
            <I.HeartActive width={15} height={15} />
            <U.Space width={5} />
            <T.Y>{getLikeText()}</T.Y>
          </S.View>
        )}
        {count.comm && (
          <S.View style={{marginLeft: 'auto'}}>
            <T.Y>{count.comm} comments</T.Y>
          </S.View>
        )}
      </S.ReactionSummary>
    );
  }

  /**
   *
   *
   *
   */
  function getLikeText() {

    if (hasMe && count?.like === 1) return 'You';
    const currUser = likes[0]?.user?.data;
    const first = currUser?.firstName;
    const last = currUser?.lastName?.length > 20 ? '' : currUser?.lastName;
    const fullName = (first + ' ' + last).trim();
    if (count?.like === 1) return fullName;

    if (hasMe && count?.like == 2) return `You and ${fullName}`;
    if (hasMe && count?.like >= 3) return `You, ${fullName} and ${count?.like - 2} others`;
    return `${fullName} and ${count?.like - 1} others`;
  }

  /**
   *
   *
   *
   */
  function getSummary() {

    const like = Math.max(rawLikes?.length || 0, props.reaction_counts?.like || 0) || undefined;
    const comm = Math.max(rawComms?.length || 0, props.reaction_counts?.comm || 0) || undefined;
    return { like, comm };
  }

  /**
   *
   *
   *
   */
  function checkHasMe() {

    if (!likes) return false;
    const ids = likes.map(elm => elm?.user?.id);
    return ids.includes(userState.id);
  }

  /**
   *
   *
   *
   */
  async function onPressLike() {

    const client = await s.connect();

    if (hasMe) {
      const isMe = elm => elm.user_id === userState.id;
      const [ reaction ] = likes.filter(isMe);
      await client.reactions.delete(reaction.id);
    } else {
      const targetFeeds = ['notification:' + props.actor.id];
      const args = ['like', props.id, null, {targetFeeds}];
      await client.reactions.add(...args);
    }

    const opts = {activity_id: props.id, kind: 'like', limit: 50};
    const rawRes = await client.reactions.filter(opts);
    setLikes(rawRes.results);
  }

  /**
   *
   *
   *
   */
  function onPressActivity() {
    if (props.noLink) return;
    nav.push('Activity', props);
  }
}

/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  one: { height: 150, borderRadius: 5, marginHorizontal: 3 },
  due: { width: (WIDTH / 2) - 5, height: 150, borderRadius: 4 },
});


/**
 *
 *
 *
 */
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
  border-color: ${p => p.theme.bg.due};
  ${props => props.isShort || 'border-bottom-width: 0.5px;'}
`;

S.IconWrapper = styled.TouchableOpacity`
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 8px 0px;
`;
