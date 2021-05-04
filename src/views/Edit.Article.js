import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import * as R from 'ramda';

import config from '../../config';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
export default function EditArticle(props) {

  const params = props.route.params;
  const [ data, setData ] = React.useState(params);
  React.useEffect(() => { getData(); }, []);
  // console.log(`params`, JSON.stringify(params, null, 2));

  return (
    <S.Container>
      <BasicHeader {...props} name={u.trimStr(params.title, 25)} />
      <S.ScrollView>
        <FastImage style={SS.main} source={{uri: params.img}} />
        <S.InnerContainer>
          <T.C opacity={0.7}>
            {params.pillar?.toUpperCase()}
          </T.C>
          <U.Space height={10} />
          <T.H3 textAlign={'center'}>
            {params.title}
          </T.H3>
          <U.Space height={10} />
          <T.C opacity={0.7}>
            Words by {params?.author?.toUpperCase()}
          </T.C>
          {params.moreInfo && (
            <React.Fragment>
              <U.Space height={10} />
              <T.C opacity={0.7}>{params?.moreInfo}</T.C>
            </React.Fragment>
          )}
          {getSectionsRaw()?.map(getParagraph) || <S.ActivityIndicator />}
        </S.InnerContainer>
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getData() {

    const PATH_URL = `${config.BASE_PATH}/api/content?edit=${params.id}`;
    const currData = await (await fetch(PATH_URL)).json();
    setData(currData);
  }

  /**
   *
   *
   *
   */
  function getSectionsRaw() {

    const maybeSections = data?.editorialPost?.contentCollection?.items?.reduce((acc, elm) => {

      if (elm.__typename === 'ArticleSell') {
        acc.push({ style: 'italic', txt: elm.sellText });
        return acc;
      }

      if (elm.__typename === 'Media') {
        acc.push({ style: 'image', url: elm.image.url });
        return acc;
      }

      if (elm.__typename === 'EditorialPostQuoteSection') {
        acc.push({ style: 'quote', txt: elm.quotation, author: elm.author });
        return acc;
      }

      const paragraphs = elm?.body?.json?.content?.reduce((subAcc, subElm) => {
        subAcc.push({ style: 'normal', txt: R.pluck('value', subElm.content).join('') });
        return subAcc;
      }, []);

      acc.push(paragraphs);
      return acc;
    }, []);


    return maybeSections?.flat(2)?.filter(e => e);
  }

  /**
   *
   *
   *
   */
  function getParagraph(elm, idx) {

    if (elm.url) {
      return (
        <FastImage
          resizeMode={'contain'}
          style={SS.img}
          key={idx}
          source={{uri: elm.url}}
        />
      );
    }

    if (elm.style === 'quote') {
      return (
        <S.Paragraph key={idx}>
          <T.CMX style={{fontStyle: 'italic', textAlign: 'center'}}>
            {elm.txt?.trim()}
          </T.CMX>
        </S.Paragraph>
      );
    }

    return (
      <S.Paragraph key={idx}>
        <T.CMX style={{fontStyle: elm.style}}>
          {elm.txt?.trim()}
        </T.CMX>
      </S.Paragraph>
    );
  }
}

/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  main: { width: Dimensions.get('window').width, height: 300 },
  img: { width: Dimensions.get('window').width, height: 250, marginVertical: 20 },
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingBottom: 50
  }]
}))`

`;

S.InnerContainer = styled.View`
  margin-top: 20px;
  padding: 0px 15px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.Paragraph = styled.View`
  margin-top: 20px
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 20px;
`;
