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


export default function CourseCard(props) {

  const nav = Navi.useNavigation();
  const totalVideos = props?.lessonActivitiesCollection?.items?.length;
  const userState = Recoil.useRecoilValue(A.userState);
  const [ marks, setMarks ] = Recoil.useRecoilState(A.bookmarks);
  const isMarked = marks?.find(elm => elm.sys.id === props.sys.id);
  const currTag = props.contentfulMetadata?.tags[0]?.length ? props.contentfulMetadata?.tags[0] : '';

  return (
    <S.Container onPress={onPress}>
      <S.VideoOverlay>
        <S.VideoOverlayBlock/>
        <S.VideosText weight={'800'} colour={'white'}>
          {totalVideos}
          <S.VideoIconWrap>
            <I.PlayCircle colour={'white'} height={'20px'} width= {'20px'}/>
          </S.VideoIconWrap>
        </S.VideosText>
      </S.VideoOverlay>
      <S.ImageWrapper>
        <S.BorderBox/>
        <FastImage style={SS.img} source={{uri: props.coverImage?.url}} />
      </S.ImageWrapper>
      <S.ContentWrapper>
        <S.Ribbons>
          {!props.isFree && (userState.isPaid ? <I.PlusUnlocked/> : <I.PlusLocked/>)}
          <S.BookmarkContainer onPress={onBookMark}>
            {isMarked ? <I.RibbonFilled/> : <I.RibbonUnfilled/>}
          </S.BookmarkContainer>
        </S.Ribbons>
        <T.CS>{currTag}</T.CS>
        <T.H5>{props.lessonName}</T.H5>
        <T.CS numberOfLines={3}>
          {props.lessonIntroductionText}
        </T.CS>
        <U.Space height={5} />
        <S.StartWrap>
          <T.CS >Start course <U.Space width={10} />
          </T.CS>
          <S.StartCircle isFree={props.isFree}><I.ArrowRight/></S.StartCircle>
        </S.StartWrap>
      </S.ContentWrapper>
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
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}


const SS = StyleSheet.create({
  img: {
    height: '100%',
    width: '200%',
    borderColor: '#F2E7DF',
    position: 'absolute',
    right: 0,
  },
});


const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  margin: 10px 15px;
  position: relative;
  overflow: hidden;
`;

S.ImageWrapper = styled.View`
  width: 40%;
  position: relative;
  aspect-ratio: 1;
`;

S.BorderBox = styled.View`
  position: absolute;
  height: 100%;
  width: 100%;
  border: 10px solid #F2E7DF;
  z-index: 1;
`;

S.ContentWrapper = styled.View`
  display: flex;
  justify-content: space-between;
  padding: 10px;
  width: 60%;
`;

S.VideoOverlay = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  position: absolute;
  height: 24px;
`;

S.VideoOverlayBlock = styled.View`
  height: 100%;
  width: 100%;
  background: black;
  opacity: 0.5;
  position: absolute;
  border-bottom-right-radius: 10px;
`;

S.VideoIconWrap = styled.View`
  padding: 5px 0 0 8px;
`;

S.VideosText = styled(T.CS)`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 0 7px 6px;
  z-index: 2;
`;

S.Ribbons = styled.View`
  z-index: 1;
  display: flex;
  flex-direction: row;
  position: absolute;
  top: 0;
  right: 20px;
`;

S.StartWrap = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.StartCircle = styled.View`
  height: 26px;
  width: 26px;
  border-radius: 50;
  background-color: ${p => p.isFree ? p.theme.colours.academyOrange : p.theme.colours.plusLime};
  display: flex;
  align-items: center;
  justify-content: center;
`;

S.BookmarkContainer = styled.TouchableOpacity`
  margin: 0 0 0 5px;
`;
