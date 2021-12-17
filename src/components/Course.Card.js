import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import analytics from '@react-native-firebase/analytics';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import Button from '../components/Button';



export default function CourseCard(props) {

  const nav = Navi.useNavigation();
  const nums = props?.lessonActivitiesCollection?.items?.length;
  const userState = Recoil.useRecoilValue(A.userState);
  const [ marks, setMarks ] = Recoil.useRecoilState(A.bookmarks);
  const isMarked = marks?.find(elm => elm.sys.id === props.sys.id);
  const currTag = (props?.courseTags || [])[0]?.toUpperCase();

  return (
    <S.Container onPress={onPress}>
      <S.TagContainer>
        <T.C color={'rgb(228, 230, 235)'}>
          {currTag}
        </T.C>
      </S.TagContainer>
      <S.VideoContainer>
        <I.Video size={17} fill={'white'} />
        <T.C color={'white'}>{nums}</T.C>
      </S.VideoContainer>
      <S.AbsoluteTopLeft>
        {!userState?.isPaid && (
          <S.LockContainer>
            <I.Lock size={13} fill={'white'} />
          </S.LockContainer>
        )}
        <S.BookmarkContainer onPress={onBookMark}>
          <I.Bookmark size={13} fill={isMarked ? 'rgb(250, 125, 0)' : 'white'} />
        </S.BookmarkContainer>
      </S.AbsoluteTopLeft>
      <FastImage style={SS.img} source={{uri: props.coverImage?.url}} />
      <S.InfoContainer>
        <T.H3>{props.lessonName}</T.H3>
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
    if (!hasAlreadyMark) return setMarks(marks?.concat(props));
    const without = marks?.filter(elm => elm.sys.id !== props.sys.id);
    setMarks(without);
  }
}



const SS = StyleSheet.create({
  img: { width: '100%', height: 190 },
});



const S = {};

S.Container = styled.TouchableOpacity`
  position: relative;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.InfoContainer = styled.View`
  padding: 20px;
`;

S.TagContainer = styled.View`
  z-index: 1;
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 3px 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
`;

S.VideoContainer = styled.View`
  z-index: 1;
  position: absolute;
  top: 162px;
  right: 12px;
  padding: 2px 4px;
  width: 40px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.AbsoluteTopLeft = styled.View`
  z-index: 1;
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.LockContainer = styled.View`
  padding: 4px 5px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: 5px;
`;

S.BookmarkContainer = styled.TouchableOpacity`
  padding: 4px 5px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;
