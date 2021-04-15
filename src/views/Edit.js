import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';

import * as U from '../components/Utils';
import * as T from '../components/Typography';


/**
 *
 *
 *
 */
const MAIN = {
  img: 'https://allbright-web.vercel.app/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F2r3ks6xyfvix%2F5Y8alNsTS1bYyBO4DLolZS%2F460ec7e780889f387af4480bd145b0bc%2F6_Negotiation_Tips_To_Help_You_Ace_Your_Appraisal_Website_hero.png&w=3840&q=75',
  category: 'BUILD',
  title: '6 Tips To Ace Giving And Receiving Feedback',
};


/**
 *
 *
 *
 */
const OTHERS = [
  {
    img: 'https://allbright-web.vercel.app/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F2r3ks6xyfvix%2F2Hv3v7Rrmq3xBRG0uUgdgn%2F7161b40143e1bd072bfaeafdf684a13a%2Fovariancancer.jpg&w=3840&q=75',
    title: '“Our mission is undoubtedly to end ovarian cancer” - The Silent Killer and How Camilla Freeman-Topper is Honouring Her Mother’s Legacy Through Fashion',
    category: 'BELIEVE',
  },
  {
    img: 'https://allbright-web.vercel.app/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F2r3ks6xyfvix%2F30C7ogIh72BuZ4UsYQaMdq%2F8e5d810d10a3254fbfa3036de9e52ab6%2FWebsite_hero.png&w=3840&q=75',
    title: '“How Going Part-Time Changed My Life”',
    category: 'BECOME',
  }
];


/**
 *
 *
 *
 */
export function All(props) {

  return (
    <S.Container>
      <MainArticle {...MAIN} />
      {OTHERS.map(getSingle)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getSingle(elm) {

    return (
      <S.SingleContainer key={elm.title}>
        <FastImage style={SS.img} source={{uri: elm.img}} />
        <S.TitleContainer>
          <T.H3 numberOfLines={3}>
            {elm.title}
          </T.H3>
        </S.TitleContainer>
      </S.SingleContainer>
    );
  }
}


/**
 *
 *
 *
 */
export function Believe(props) {

  return (
    <S.Container>
      <T.H1>Believe</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Build(props) {

  return (
    <S.Container>
      <T.H1>Build</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Become(props) {

  return (
    <S.Container>
      <T.H1>Become</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function MainArticle(props) {

  return (
    <SA.Container>
      <FastImage style={SS.main} source={{uri: props.img}} />
      <U.Space height={10} />
      <SA.InnerContainer>
        <T.H3>{props.title}</T.H3>
      </SA.InnerContainer>
    </SA.Container>
  );
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  main: { width: Dimensions.get('window').width, height: 300 },
  img: { width: 150, height: 150 },
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;

S.SingleContainer = styled.View`
  height: 150px;
  margin-top: 20px;
  padding: 0px 15px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.TitleContainer = styled.View`
  padding: 0px 15px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;


/**
 *
 *
 *
 */
const SA = {};

SA.Container = styled.View`

`;

SA.InnerContainer = styled.View`
  padding: 0px 15px;
`;
