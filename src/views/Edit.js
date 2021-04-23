import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';


/**
 *
 *
 *
 */
const A_PATH = ['homePage', 'sectionsCollection', 'items'];
const B_PATH = ['editorialPostCollection', 'items'];


/**
 *
 *
 *
 */
export function All(props) {

  const nav = Navi.useNavigation();
  const [ rawData, setRawData ] = React.useState([]);
  React.useEffect(() => { getData(); }, []);
  const articles = u.getPath(A_PATH, rawData)?.reduce(toSimpleFormat, []);
  const main = getMainArticle();

  return (
    <S.Container>
      <SA.Container onPress={() => nav.navigate('Edit.Article', main)}>
        <FastImage resizeMode={'cover'} style={SS.main} source={{uri: main.img}} />
        <U.Space height={10} />
        <SA.InnerContainer>
          <T.C opacity={0.7}>
            {main.pillar?.toUpperCase()}
          </T.C>
          <U.Space height={10} />
          <T.H3>{main.title}</T.H3>
          <U.Space height={10} />
          <SA.Line height={2} />
        </SA.InnerContainer>
      </SA.Container>
      {articles?.map(e => <EditSingle key={e.id} {...e} />)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getData() {

    const PATH_URL = `${config.BASE_PATH}/api/content?edits=true`;
    const data = await (await fetch(PATH_URL)).json();
    setRawData(data);
  }

  /**
   *
   *
   *
   */
  function getMainArticle() {

    return {
      id: rawData?.homePage?.headerPost?.sys?.id,
      author: rawData?.homePage?.headerPost?.author,
      title: rawData?.homePage?.headerPost?.postTitle,
      pillar: rawData?.homePage?.headerPost?.pillar?.pillar,
      img: rawData?.homePage?.headerPost?.image?.url,
    };
  }
}

/**
 *
 *
 *
 */
export function Money(props) {

  const data = useGetEditsHook('Money');
  const articles = u.getPath(B_PATH, data)?.reduce(toSimpleFormat, []);

  return (
    <S.Container>
      {articles?.map(e => <EditSingle key={e.id} {...e} />)}
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Believe(props) {

  const data = useGetEditsHook('Believe');
  const articles = u.getPath(B_PATH, data)?.reduce(toSimpleFormat, []);

  return (
    <S.Container>
      {articles?.map(e => <EditSingle key={e.id} {...e} />)}
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Build(props) {

  const data = useGetEditsHook('Build');
  const articles = u.getPath(B_PATH, data)?.reduce(toSimpleFormat, []);

  return (
    <S.Container>
      {articles?.map(e => <EditSingle key={e.id} {...e} />)}
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Become(props) {

  const data = useGetEditsHook('Become');
  const articles = u.getPath(B_PATH, data)?.reduce(toSimpleFormat, []);

  return (
    <S.Container>
      {articles?.map(e => <EditSingle key={e.id} {...e} />)}
    </S.Container>
  );
}


/**
 *
 *
 *
 */
function EditSingle(props) {

  const nav = Navi.useNavigation();

  return (
    <S.InnerContainer onPress={() => nav.navigate('Edit.Article', props)}>
      <FastImage style={SS.img} source={{uri: props.img}} />
      <S.SubContainer>
        <T.C opacity={0.7}>
          {props.pillar?.toUpperCase()}
        </T.C>
        <U.Space height={5} />
        <T.H3 numberOfLines={4}>
          {props.title}
        </T.H3>
      </S.SubContainer>
    </S.InnerContainer>
  );
}


/**
 *
 *
 *
 */
function useGetEditsHook(pillar) {

  const [ rawData, setRawData ] = React.useState([]);
  React.useEffect(() => { getData(); }, []);
  return rawData;

  /**
   *
   *
   *
   */
  async function getData() {

    const PATH_URL = `${config.BASE_PATH}/api/content?edits=true&pillar=${pillar}`;
    const data = await (await fetch(PATH_URL)).json();
    setRawData(data);
  }
}


/**
 *
 *
 *
 */
function toSimpleFormat(acc, elm) {

  if (elm.__typename === 'OneByOneHorizontalCard') {

    acc.push({
      id: elm.post?.sys?.id,
      author: elm.post?.author,
      moreInfo: elm.post?.moreInfo,
      title: elm.post?.postTitle,
      pillar: elm.post?.pillar?.pillar,
      img: elm.post?.image?.url,
    });

    return acc;
  }

  if (elm.__typename === 'TwoByOneVerticalRow') {

    acc.push({
      id: elm.postLeft?.sys?.id,
      author: elm.postLeft?.author,
      moreInfo: elm.postLeft?.moreInfo,
      title: elm.postLeft?.postTitle,
      pillar: elm.postLeft?.pillar?.pillar,
      img: elm.postLeft?.image?.url,
    });

    acc.push({
      id: elm.postRight?.sys?.id,
      author: elm.postRight?.author,
      moreInfo: elm.postRight?.moreInfo,
      title: elm.postRight?.postTitle,
      pillar: elm.postRight?.pillar?.pillar,
      img: elm.postRight?.image?.url,
    });

    return acc;
  }

  if (elm.postTitle && !elm.__typename) {

    acc.push({
      id: elm.sys?.id,
      author: elm.author,
      moreInfo: elm.moreInfo,
      title: elm.postTitle,
      pillar: elm.pillar?.pillar,
      img: elm.image?.url,
    });

    return acc;
  }

  return acc;
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  main: { width: Dimensions.get('window').width, height: 300 },
  img: { width: 150, height: 150, borderRadius: 5 },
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

S.InnerContainer = styled.TouchableOpacity`
  height: 150px;
  margin-top: 20px;
  padding: 0px 15px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.SubContainer = styled.View`
  flex: 1;
  padding: 0px 10px 0px 10px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
`;


/**
 *
 *
 *
 */
const SA = {};

SA.Container = styled.TouchableOpacity`

`;

SA.InnerContainer = styled.View`
  padding: 0px 15px;
`;

SA.Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
`;
