import React from 'react';
import styled from 'styled-components/native';
import dayjs from 'dayjs';
import updateLocale from 'dayjs/plugin/updateLocale';
import relativeTime from 'dayjs/plugin/relativeTime';

import * as T from './Typography';
import ImageInitials from './ImageInitials';
import { TinyButton } from './Button';

/**
 *
 *
 *
 */
dayjs.extend(updateLocale);
dayjs.extend(relativeTime);


/**
 *
 *
 *  Resources:
 *  - https://day.js.org/docs/en/customization/relative-time
 */
dayjs.updateLocale('en', {
  relativeTime: {
    past: '%s',
    s:    '%ds',
    m:    '%dm',
    mm:   '%dm',
    h:    '1h',
    hh:   '%dh',
    d:    '1d',
    dd:   '%dd',
    M:    '%dd',
    MM:   '%dm',
    y:    '%dy',
    yy:   '%dy',
  }
});


/**
 *
 *
 *
 */
export default function ActivityComment(props) {
  // console.log(`ActivityComment:props`, props);
  const [ comments, setComments ] = React.useState(props.latest_reactions.comment);
  console.log(`comments`, comments);
  if (!comments) return null;

  return (
    <S.Container>
      {comments?.map(elm => <Comment key={elm.id} {...elm} />)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function Comment(subProps) {
    console.log(`Comment:subProps`, subProps);
    const actor = subProps.user.data;
    const time = dayjs(subProps.created_at).fromNow(true);

    return (
      <S.InnerContainer>
        <ImageInitials {...actor} />
        <S.InnerInfo>
          <T.CMB>{actor.name}</T.CMB>
          <T.CM>{subProps.data.text}</T.CM>
          <S.SubInnerInfo>
            <T.CS>{time}</T.CS>
            <T.C style={{marginLeft: 20, color: 'rgb(65, 65, 67)'}} onPress={onPressReply}>
              REPLY
            </T.C>
          </S.SubInnerInfo>
          <S.ViewContainer>

              <T.C color={'rgb(65, 65, 67)'}>
                VIEW REPLIES (3)
              </T.C>

          </S.ViewContainer>
        </S.InnerInfo>
      </S.InnerContainer>
    );

    /**
     *
     *
     *
     */
    function onPressReply() {}
  }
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
  /* background: yellow; */
`;

S.InnerContainer = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 20px;
  /* background: red; */
`;

S.InnerInfo = styled.View`
  flex-shrink: 1;
  margin-left: 10px;
  background: rgba(0, 250, 0, 0.5);
`;

S.SubInnerInfo = styled.View`
  display: flex;
  flex-direction: row;
  margin-top: 5px;
`;

S.ViewContainer = styled.View`
  margin-top: 10px;
  padding: 6px 10px;
  background: rgb(243, 233, 226);
  border-radius: 4px;
`;

// S.ViewButton = styled.TouchableOpacity`
//   padding: 6px 10px;
//   background: rgb(243, 233, 226);
//   border-radius: 4px;
// `;
