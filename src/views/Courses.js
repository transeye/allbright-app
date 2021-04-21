import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import config from '../../config';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import CourseCard from '../components/Course.Card';


/**
 *
 *
 *
 */
const KEY = '@COURSES';


/**
 *
 *
 *
 */
export default function Courses(props) {

  const navigation = Nav.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ courses, setCourses ] = React.useState();
  React.useEffect(() => { onGetCourses(); }, []);

  return (
    <S.ScrollView>
      {getInnerContent()}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    if (isLoading) return <S.ActivityIndicator />;
    return courses?.lessonCollection?.items?.slice(0, 15)?.map(getCourse);
  }

  /**
   *
   *
   *
   */
  async function onGetCourses() {

    const maybeCache = await AsyncStorage.getItem(KEY);
    if (maybeCache) setCourses(JSON.parse(maybeCache));

    const PATH_URL = config.BASE_PATH + '/api/content?courses=true';
    const data = await (await fetch(PATH_URL)).json();
    setCourses(data);
    setIsLoading(false);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(KEY, writeCache);
  }

  /**
   *
   *
   *
   */
  function getCourse(elm) {

    const subProps = { key: elm.sys.id, ...elm };
    return <CourseCard {...subProps} />;
  }
}


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView`
  padding-top: 10px;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 10px;
`;
