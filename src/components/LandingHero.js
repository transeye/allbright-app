import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import FastImage from 'react-native-fast-image';
import { StyleSheet } from 'react-native';
import dayjs from 'dayjs';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import axios from "axios";
import config from '../../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';

import * as c from '../constants';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as T from './Typography'
import * as U from './Utils';
import * as theme from './Theme';
import LandingBanner from "./LandingBanner";

export default function LandingHero() {

  const userState = Recoil.useRecoilValue(A.userState);
  const nav = Navi.useNavigation();

  const [dynamicContent, setDynamicContent] = React.useState();
  React.useEffect(() => { getDynamicContent(); }, []);


  return (
    <>
      <U.Space height={20}/>
      <S.TextWrap>
        <T.H2Rox>Welcome, {userState.firstName}</T.H2Rox>
        <S.Line/>
      </S.TextWrap>
      <S.TextWrap>
        <T.H3>Today at AllBright:</T.H3>
      </S.TextWrap>
      <U.Space height={5} />
      <LandingBanner/>
      {dynamicContent && dynamicContent?.map(getFeatureContent)}
    </>
  );


  function getFeatureContent(feature) {

    return (
      <>
        <S.FeatureWrap onPress={onPress} key={feature.id}>
          <S.ImageWrap>
            <S.BorderBox/>
            <FastImage
              source={{uri: feature.imageUrl}}
              style={feature.contentType === 'ARTICLE' ? SS.author : SS.img}
            />
          </S.ImageWrap>
            <S.ContentWrap>
              <FeatureTitle/>
              <U.Space height={10} />
              <T.CL numberOfLines={3}>{feature.heading}</T.CL>
            </S.ContentWrap>
        </S.FeatureWrap>
        <S.Line />
      </>
    );


    async function onPress() {

      await analytics().logEvent('Feed_Hero', {
        action: 'Click Dynamic Landing Content',
        value: +(!userState.isFree || userState.isPaidUser),
        contentType: feature.contentType,
      });

      function route() {
        if (feature.contentType === 'ARTICLE') return 'Edit.Article';
        if (feature.contentType === 'COURSE') return 'Course';
        if (feature.contentType === 'EVENT') return 'Event';
      }
  
      nav.push(route(), feature);
    }


    function FeatureTitle() {

      let featureContent;

      if (feature.contentType === 'EVENT') {
        featureContent = `${feature.contentType} · ${dayjs.unix(feature.startTime).format('ddd D MMM · h:mmA')}`;
      } else if (feature.contentType === 'ARTICLE') {
        const timeToRead = Math.round(feature.wordCount / 200);
        featureContent = `${feature.contentType} · ${timeToRead} min read`;
      } else if (feature.contentType === 'COURSE') {
        featureContent = `${feature.contentType} · ${feature.courseLength} clips · ${feature.author}`;
      }

      return <T.H5 colour={theme.colours.teal}>{featureContent}</T.H5>
    }
  }

  async function getDynamicContent() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_DYNAMIC_CONTENT);
    const parsedCache = JSON.parse(maybeCache);
    const today = dayjs().format('YY-MM-DD');

    if (parsedCache && parsedCache?.cachedDate === today) {
      return setDynamicContent(parsedCache);
    }

    try {
    const token = await f.getAccessToken();
    const headers = { authorization: `Bearer ${token}`};
    const { data } = await axios.post(`${config.BASE_PATH}/api/contentful.get-landing-dynamic-content`, { headers });
    data.cachedDate = today;
    setDynamicContent(data);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(c.CACHE_DYNAMIC_CONTENT, writeCache);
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
  author: {width: '100%', height: '100%', borderRadius: 25, marginRight: 10},
});

const S =  {};

S.TextWrap = styled.View`
  padding: 0 15px 0 15px;
  flex-wrap: wrap;
  display: flex;
`;

S.FeatureWrap = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  margin: 0 10px;
  overflow: hidden;
`;

S.ImageWrap = styled.View`
  width: 30%;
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

S.ContentWrap = styled.View`
  padding: 20px 10px;
  width: 70%;
`;

S.Line = styled.View`
  width: 100%;
  height: 1px;
  background-color: ${p => p.theme.bg.overlay};
  margin: 10px 0;
`;