import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';
import updateLocalePlugin from 'dayjs/plugin/updateLocale';
import relativeTimePlugin from 'dayjs/plugin/relativeTime';
import dayjs from 'dayjs';

import * as A from '../atoms';
import * as U from './Utils';
import * as T from './Typography';
import ImageInitials from './ImageInitials';
import { TinyButton } from './Button';


/**
 *
 *
 *
 */
dayjs.extend(updateLocalePlugin);
dayjs.extend(relativeTimePlugin);


/**
 *
 *
 *
 *  Resources:
 *  - https://day.js.org/docs/en/customization/relative-time
 */
const relativeTime = {
  past: '%s',
  s:    '%ds',
  m:    '%ds',
  mm:   '%dm',
  h:    '1h',
  hh:   '%dh',
  d:    '1d',
  dd:   '%dd',
  M:    '%dd',
  MM:   '%dm',
  y:    '%dy',
  yy:   '%dy',
};


/**
 *
 *
 *
 */
export default function ActivityComment(props) {

  const currAtom = A.onActivityWithId(props.id);
  const activity = Recoil.useRecoilValue(currAtom);
  const comm = activity?.latest_reactions?.comm;
  if (!comm) return null;

  return (
    <S.Container>
      {comm?.map(getComment)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getComment(elm) {

    const setCurrReply = props.setCurrReply;
    const subProps = {key: elm.id, setCurrReply, ...elm};
    return <Comment {...subProps} />;
  }
}


/**
 *
 *
 *
 */
export function Comment(props) {

  dayjs.updateLocale('en', {relativeTime});
  const nav = Navi.useNavigation();
  const [ isView, setIsView ] = React.useState(false);
  const replies = props.latest_children?.reply;
  const likes = props.latest_children?.like;
  const time = dayjs(props.created_at).fromNow(true);
  const actor = {...props.user, ...props.user.data};
  const onProfile = () => nav.push('Profile', actor);
  const numReplies = replies?.length;
  const numLikes = likes?.length;

  return (
    <S.InnerContainer>
      <ImageInitials onPress={onProfile} size={'mid'} {...actor} />
      <S.InnerInfo>
        <T.CMB onPress={onProfile}>
          {actor.name}
        </T.CMB>
        <T.CM>{props.data.text}</T.CM>
        <S.SubInnerInfo>
          <T.CS>{time}</T.CS>
          <TT.C onPress={onStartReply}>
            REPLY
          </TT.C>
        </S.SubInnerInfo>
        {getMaybeMore()}
      </S.InnerInfo>
    </S.InnerContainer>
  );

  /**
   *
   *
   *
   */
  function getMaybeMore() {

    if (isView) return replies?.map(getReply);
    if (!numReplies) return null;
    const onPress = () => setIsView(true);
    const subProps = { onPress };

    return (
      <S.TinyButton {...subProps}>
        VIEW REPLIES ({numReplies})
      </S.TinyButton>
    );
  }

  /**
   *
   *
   *
   */
  function getReply(elm) {

    const subProps = {key: elm.id, ...elm};
    return <Reply {...subProps} />;
  }

  /**
   *
   *
   *
   */
  function onStartReply() {

    if (!props.setCurrReply) return;
    props.setCurrReply(props);
  }
}


/**
 *
 *
 *
 */
export function Reply(props) {

  const nav = Navi.useNavigation();
  const actor = {...props.user, ...props.user.data };
  const onProfile = () => nav.push('Profile', actor);

  return (
    <SR.Container>
      <ImageInitials {...props.user.data} size={'sml'} />
      <SR.InnerInfo>
        <T.CMB onPress={onProfile}>
          {props.user.data.name}
        </T.CMB>
        <T.CM>{props.data.text}</T.CM>
      </SR.InnerInfo>
    </SR.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  display: flex;
  flex-direction: column;
  padding: 0px 15px;
  padding-top: 20px;
`;

S.InnerContainer = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 20px;
`;

S.InnerInfo = styled.View`
  flex-shrink: 1;
  margin-left: 10px;
`;

S.SubInnerInfo = styled.View`
  display: flex;
  flex-direction: row;
  margin-top: 5px;
  margin-bottom: 5px;
`;

S.ViewContainer = styled.TouchableOpacity`
  margin-top: 10px;
  padding: 6px 10px;
  background: rgb(243, 233, 226);
  border-radius: 4px;
  width: 150px;
`;

S.TinyButton = styled(TinyButton)`
  border-radius: 10px;
  padding: 6px 12px;
`;


/**
 *
 *
 *
 */
const SR = {};

SR.Container = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-top: 5px;
`;

SR.InnerInfo = styled.View`
  flex-shrink: 1;
  margin-left: 10px;
`;


/**
 *
 *
 *
 */
const TT = {};

TT.C = styled(T.C)`
  margin-left: 20px;
  color: rgb(65, 65, 67);
`;
