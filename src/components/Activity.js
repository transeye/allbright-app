import React from 'react';
import styled from 'styled-components/native';
import { useNavigation } from '@react-navigation/native';

import * as U from './Utils';
import * as T from './Typography';
import * as Icons from './Icons';
import Image from  './Image';
import ActivityHeader from './ActivityHeader';
import ActivityComment from './ActivityComment';
import RichText from './RichText';


/**
 *
 *
 *
 */
const TOKEN = '2ccdd8da2dd642eb21302e76051c4c0b081c12b5';
const USER_ID = 'ZqJxVrDuX1hTSWxldOA5cqAnNOl1';


/**
 *
 *
 *
 *
 */
export default function Activity(props) {

  const navigation = useNavigation();
  const count = React.useMemo(getSummary, [props]);
  const hasMe = React.useMemo(checkHasMe, [props]);
  const hasSummary = React.useMemo(checkHasSummary, [props]);
  const dataObj = JSON.parse(props?.object ?? '{}');
  const urls = (dataObj.urls ?? props.urls);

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
            {hasMe ? <Icons.HeartActive style={{marginRight: 5}} /> : <Icons.Heart style={{marginRight: 5}} />}
            {count.like && <T.CMB>{count.like}</T.CMB>}
          </S.IconWrapper>
          <S.IconWrapper onPress={onPressComment}>
            <Icons.Write style={{marginRight: 5}} />
            {count.comment && <T.CMB>{count.comment}</T.CMB>}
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

    const [ one, two, three, ...rest ] = urls;
    const num = urls.length;

    if (num === 1) return <Image key={one} uri={one} />;
    // if (num === 2) return ...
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
            <Icons.HeartActive width={15} height={15} />
            <U.Space width={5} />
            <T.Y>{getLikeText()}</T.Y>
          </S.View>
        )}
        {count.comment && (
          <S.View style={{marginLeft: 'auto'}}>
            <T.Y>{count.comment} comments</T.Y>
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
    const likes = props.latest_reactions?.like;
    const currUser = likes[0].user.data;
    const fullName = currUser.name ?? currUser.firstName + ' ' + currUser.lastName;
    if (count?.like === 1) return fullName;
    return fullName + ' and ' + (count?.like - 1) + ' others';
  }

  /**
   *
   *
   *
   */
  function getSummary() {

    const like = props.reaction_counts?.like || undefined;
    const comment = props.reaction_counts?.comment || undefined;
    return { like, comment };
  }

  /**
   *
   *
   *
   */
  function checkHasMe() {

    const likes = props.latest_reactions?.like;
    if (!likes) return false;
    const ids = likes.map(elm => elm.user.id);
    return ids.includes(USER_ID);
  }

  /**
   *
   *
   *
   */
  function checkHasSummary() {
    return !!(count.like ?? count.comment);
  }

  /**
   *
   *
   *
   */
  function onPressLike() {}

  /**
   *
   *
   *
   */
  function onPressComment() {}

  /**
   *
   *
   *
   */
  function onPressActivity() {
    if (props.noLink) return;
    navigation.push('Activity', props);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  background: rgb(255, 255, 255);
  border-color: rgb(242, 231, 223);
  /* border-bottom-width: 0.5px; */
  /* border-top-width: 0.5px; */
  margin-bottom: 10px;
`;

S.InnerContainer = styled.View`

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
  border-color: rgb(242, 231, 223);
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
