import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import * as AuthContext from '../components/AuthContext';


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
  const auth = React.useContext(AuthContext.Context);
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

    const subProps = {
      key: elm.sys.id,
      onPress: () => navigation.push('Course', elm),
    };

    return (
      <S.Container {...subProps}>
        <S.TagContainer>
          <T.C color={'rgb(228, 230, 235)'}>
            {elm.courseTags[0].toUpperCase()}
          </T.C>
        </S.TagContainer>
        <FastImage style={SS.img} source={{uri: elm.coverImage.url}} />
        <S.InfoContainer>
          <T.H3>{elm.lessonName}</T.H3>
          <U.Space height={5} />
          <T.CS numberOfLines={3}>
            {elm.lessonIntroductionText}
          </T.CS>
        </S.InfoContainer>
      </S.Container>
    );
  }
}

/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: { width: '100%', height: 190 }
});


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView`
  padding-top: 10px;
`;

S.Container = styled.TouchableOpacity`
  position: relative;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 10px;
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
