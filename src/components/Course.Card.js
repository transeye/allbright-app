import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import analytics from '@react-native-firebase/analytics';
import * as Sentry from '@sentry/react-native';

import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as theme from '../components/Theme';


export default function CourseCard(props) {

  const nav = Navi.useNavigation();
  const nums = props?.lessonActivitiesCollection?.items?.length;
  const userState = Recoil.useRecoilValue(A.userState);
  const [ marks, setMarks ] = Recoil.useRecoilState(A.bookmarks);
  const isMarked = marks?.find(elm => elm.sys.id === props.sys.id);
  const currTag = (props?.contentfulMetadata?.tags || [])[0];
  const showLock = !userState.isPaid && !props.isFree;

  return (
    <S.Container onPress={onPress}>
      <S.TagContainer>
        <T.CM colour={'rgb(228, 230, 235)'}>
          {currTag?.name ?? currTag}
        </T.CM>
      </S.TagContainer>
      <S.VideoContainer>
        <I.Video size={17} fill={'white'} />
        <T.CM colour={'white'}>{nums}</T.CM>
      </S.VideoContainer>
      <S.AbsoluteTopLeft>
        {showLock && (
          <S.LockContainer>
            <I.Lock size={13} fill={'white'} />
          </S.LockContainer>
        )}
        <S.BookmarkContainer onPress={onBookMark} bgColour={isMarked ? 'white' : 'black'}>
          <I.Bookmark size={13} fill={isMarked ? theme.colours.teal : 'white'} />
        </S.BookmarkContainer>
      </S.AbsoluteTopLeft>
      <FastImage style={SS.img} source={{uri: props.coverImage?.url}} />
      <S.InfoContainer>
        <T.H4>{props.lessonName}</T.H4>
        <U.Space height={5} />
        <T.CS numberOfLines={3}>
          {props.lessonIntroductionText}
        </T.CS>
      </S.InfoContainer>
    </S.Container>
  );

  async function onPress() {

    await analytics().logEvent('Academy', {
      action: 'Click Content',
      value: +(!userState.isFree || userState.isPaidUser),
      course: props.lessonName,
    });

    nav.navigate('Course', props);
  }

  async function onBookMark() {

    await analytics().logEvent('Academy', {
      action: 'Bookmark Content',
      course: props.lessonName,
    });

    const hasAlreadyMark = marks?.find(elm => elm.sys.id === props.sys.id);
    const newMarks = hasAlreadyMark ? marks?.filter(elm => elm.sys.id !== props.sys.id) : marks?.concat(props);
    setMarks(newMarks);
    const savedCoursesIds = newMarks.map(course => course.sys.id);
    const payload = u.clean({
      savedCourses: savedCoursesIds,
    });
    try {
      await firebase.patch('users', userState.id, payload);
    } catch(err) {
      Sentry.captureException(err);
    }    
  }
}


const SS = StyleSheet.create({
  img: { width: '100%', height: 190 },
});



const S = {};

S.Container = styled.TouchableOpacity`
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-radius: 4px;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  position: relative;
`;

S.InfoContainer = styled.View`
  padding: 20px;
`;

S.TagContainer = styled.View`
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  padding: 3px 10px;
  position: absolute;
  right: 12px;
  top: 12px;
  z-index: 1;
`;

S.VideoContainer = styled.View`
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding: 2px 4px;
  position: absolute;
  right: 12px;
  top: 162px;
  width: 40px;
  z-index: 1;
`;

S.AbsoluteTopLeft = styled.View`
  align-items: center;
  display: flex;
  flex-direction: row;
  justify-content: center;
  left: 12px;
  position: absolute;
  top: 12px;
  z-index: 1;
`;

S.LockContainer = styled.View`
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  padding: 4px 5px;
`;

S.BookmarkContainer = styled.TouchableOpacity`
  align-items: center;
  background-color: ${p => p.bgColour};
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  padding: 4px 5px;
`;
