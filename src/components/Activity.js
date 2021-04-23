import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import Image from  './Image';
import * as Atoms from '../atoms';
import ActivityHeader from './ActivityHeader';
import ActivityComment from './ActivityComment';
import RichText from './RichText';
import * as AuthContext from './AuthContext';


/**
 *
 *
 *
 *
 */
export default function Activity(props) {

  const navigation = Navi.useNavigation();
  const currUser = Recoil.useRecoilValue(Atoms.userState);
  const count = React.useMemo(getSummary, [props]);
  const hasMe = React.useMemo(checkHasMe, [props]);
  const hasSummary = React.useMemo(checkHasSummary, [props]);
  const dataObj = JSON.parse(props?.object ?? '{}');
  const urls = props.assets.map(elm => elm.url);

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
          <S.IconWrapper onPress={onPressComment}>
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
    const likes = props.latest_reactions?.like;
    const currUser = likes[0].user.data;
    const first = currUser.firstName;
    const last = currUser.lastName.length > 20 ? '' : currUser.lastName;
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

    const like = props.reaction_counts?.like || undefined;
    const comm = props.reaction_counts?.comm || undefined;
    return { like, comm };
  }

  /**
   *
   *
   *
   */
  function checkHasMe() {

    const likes = props.latest_reactions?.like;
    if (!likes) return false;
    const ids = likes.map(elm => elm?.user?.id);
    return ids.includes(currUser.id);
  }

  /**
   *
   *
   *
   */
  function checkHasSummary() {
    return !!(count.like ?? count.comm);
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
  background: ${p => p.theme.bg.primo};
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
