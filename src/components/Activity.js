import React from 'react';
import styled from 'styled-components/native';
import { useNavigation } from '@react-navigation/native';

import * as T from './Typography';
import * as Icons from './Icons';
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
 */
export default function Activity(props) {
  // console.log(`Activity:props`, props);
  const navigation = useNavigation();
  const count = React.useMemo(getSummary, [props]);
  const hasMe = React.useMemo(chackHasMe, [props]);

  return (
    <S.Container activeOpacity={props.noLink ? 1 : 0.2} onPress={onPressActivity}>
      <ActivityHeader {...props} />
      <S.InnerContainer>
        <RichText {...props} />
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
  function chackHasMe() {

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
  border-bottom-width: 0.5px;
  border-top-width: 0.5px;
  margin-bottom: 10px;
`;

S.InnerContainer = styled.View`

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
