import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {StyleSheet, Dimensions} from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import dayjs from 'dayjs';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as firebase from '../utils/firebase';
import * as A from '../atoms';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Sentry from '@sentry/react';



const FEATURE = ['localisedContent', 'feature'];
const SUBFEATURES = ['localisedContent', 'subFeaturesCollection', 'items'];
const SPONSORED = ['localisedContent', 'sponsoredCollection', 'items'];
const ARTICLES = ['articleCollection', 'items'];



export function All() {

  const [articles, setArticles] = React.useState({});
  React.useEffect(() => {getData();}, []);
  const articleKeys = Object.keys(articles);

  if (!articleKeys.length || articleKeys.some(key => !articles[key])) return null;

  return (
    <S.Container showsVerticalScrollIndicator={false}>
      <EditVertical {...articles.feature} trending={articles.trending} img="feature" />
      {articles.subFeatures.map(e => <EditHorizontal key={e.sys.id} {...e} trending={articles.trending} img="sub" />)}
      <S.Carousel>
        <T.H2 style={{marginLeft: 16}}>Trending</T.H2>
        <SC.Container horizontal showsHorizontalScrollIndicator={false}>
          {articles.trending.map(e => <EditVertical key={e.sys.id} {...e} trending={articles.trending}  img="carousel" />)}
        </SC.Container>
      </S.Carousel>
      {articles.sponsored.length > 0 && (
        <S.Carousel>
          <T.H2 style={{marginLeft: 16}}>From our Partners</T.H2>
          <SC.Container horizontal showsHorizontalScrollIndicator={false}>
            {articles.sponsored.map(e => <EditVertical key={e.sys.id} {...e} trending={articles.trending}  img="carousel" />)}
          </SC.Container>
        </S.Carousel>
      )}
      {articles.more.map(e => <EditVertical key={e.sys.id} {...e} trending={articles.trending}  img="more" />)}
    </S.Container>
  );


  async function getData() {

    const PATH_URL = `${config.BASE_PATH}/api/content?editAll=true`;

    const fbArticleData = await firebase.list('articles');
    const fbAuthorData = await firebase.list('authors');

    try {
      const data = await (await fetch(PATH_URL)).json();
      const byNotLocalised = article => [feature, ...subFeatures, ...sponsored].every(a => a.sys.id !== article.sys.id);
      const byPopular = (a, b) => b.score - a.score;
      const byLatest = (a, b) => b.firstPublished - a.firstPublished;

      const feature = addFbInfo(u.getPath(FEATURE, data));
      const subFeatures = u.getPath(SUBFEATURES, data).map(addFbInfo);
      const sponsored = u.getPath(SPONSORED, data).map(addFbInfo);
      const trending = u.getPath(ARTICLES, data)?.filter(byNotLocalised).map(addFbInfo).sort(byPopular);
      const more = trending.splice(4).sort(byLatest);

      setArticles({feature, subFeatures, trending, sponsored, more});


      function addFbInfo(article) {

        const fbArticle = fbArticleData.find(a => a.id === article.sys.id);
        const fbAuthor = fbAuthorData.find(a => a.email === article.author);

        return {...article, ...fbArticle, author: fbAuthor || null};
      }
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}


export function User(props) {

  const page = props.route.name.toLowerCase();
  const [articles, setArticles] = React.useState({});
  const userState = Recoil.useRecoilValue(A.userState);
  React.useEffect(() => {getData();}, [userState]);

  return (
    <S.Container showsVerticalScrollIndicator={false}>
      {articles.top?.id ? (
        <>
          <EditVertical {...articles.top} img="feature" />
          {articles.rest.map(e => <EditVertical key={e.sys.id} {...e} img="more" />)}
        </>
      ) : (
        <T.H2>You have no {page} articles</T.H2>
      )}
    </S.Container>
  );


  async function getData() {

    const fbArticleData = await firebase.list('articles');
    const fbAuthorData = await firebase.list('authors');
    const authorIds = userState.authors.map(a => fbAuthorData.find(d => d.id === a).email);

    const CONDITIONS = {
      saved: userState.articles,
      followed: authorIds,
      recommended: userState.goals,
    };

    const PATH_URL = `${config.BASE_PATH}/api/content?editAll=${page}&condition=${CONDITIONS[page]}`;
    try {
      const data = await (await fetch(PATH_URL)).json();

      const byLatest = (a, b) => b.firstPublished - a.firstPublished;
      const byPopular = (a, b) => b.score - a.score;

      const SORT = {
        saved: byLatest,
        followed: byLatest,
        recommended: byPopular,
      };

      const [top, ...rest] = u.getPath(ARTICLES, data).map(addFbInfo).sort(SORT[page]);

      setArticles({top, rest});


      function addFbInfo(article) {

        const fbArticle = fbArticleData.find(a => a.id === article.sys.id);
        const fbAuthor = fbAuthorData.find(a => a.email === article.author);

        return {...article, ...fbArticle, author: fbAuthor || null};
      }
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}


function EditVertical(props) {

  const nav = Navi.useNavigation();

  return (
    <SV.Card onPress={() => {
      nav.navigate('Edit.Article', props);
      onPress();
      }} isCarousel={props.img === 'carousel'}>
      <FastImage style={SS[props.img]} source={{uri: props.heroImage.image.url}} />
      <ArticleInfo {...props} />
    </SV.Card>
  );
}


function EditHorizontal(props) {

  const nav = Navi.useNavigation();

  return (
    <SH.Card onPress={() => {
      nav.navigate('Edit.Article', props);
      onPress(props.title);
      }}>
      <FastImage style={SS[props.img]} source={{uri: props.heroImage.image.url}} />
      <ArticleInfo {...props} />
    </SH.Card>
  );
}

async function onPress(title){
  await analytics().logEvent('Edit', {
    action: 'Click Content',
    value: title,
  });

}

function ArticleInfo(props) {

  const topic = props.topic.toUpperCase();
  const byAuthor = props.author ? `BY ${props.author.name.toUpperCase()}` : '';
  const minsToRead = `${Math.round(props.wordCount / 200)} MIN READ`;
  const datePublished = dayjs.unix(props.firstPublished).format('DD MMMM YYYY').toUpperCase();

  return (
    <SA.Info>
      <SA.Row>
        <SA.Shorten>
          <T.C numberOfLines={1}>{topic}</T.C>
        </SA.Shorten>
        <U.Space width={20} />
        <T.C weight={500}>{datePublished}</T.C>
      </SA.Row>
      <U.Space height={10} />
      <T.CXL numberOfLines={3}>{props.title}</T.CXL>
      <U.Space height={10} />
      <SA.Row>
        <SA.Shorten>
        <T.C weight={500} numberOfLines={1}>{byAuthor}</T.C>
        </SA.Shorten>
        <U.Space width={20} />
        <T.C weight={500}>{minsToRead}</T.C>
      </SA.Row>
    </SA.Info>
  );
}


const SS = StyleSheet.create({
  feature: { width: Dimensions.get('window').width, height: Dimensions.get('window').width, marginLeft: -16, marginTop: -16 },
  sub: { width: 100, height: 100, marginLeft: 10},
  carousel: { width: 300, height: 300},
  more: { width: Dimensions.get('window').width - 32, height: Dimensions.get('window').width - 32 },
});


const S = {};

S.Container = styled.ScrollView`
  padding: 16px;
`;

S.Carousel = styled.View`
  padding: 60px 0;
  margin: 0 -16px;
`;


const SC = {};

SC.Container = styled.ScrollView`
  padding: 16px;
`;


const SV = {};

SV.Card = styled.TouchableOpacity`
  ${p => p.isCarousel ? `
    margin-right: 32px;
    width: 300px;
  ` : `
    min-height: 580px;
  `}
`;


const SH = {};

SH.Card = styled.TouchableOpacity`
  align-items: center;
  flex-direction: row-reverse;
  height: 180px;
`;


const SA = {};

SA.Info = styled.View`
  flex: 1;
  padding: 20px 0;
`;

SA.Row = styled.View`
  flex-direction: row;
`;

SA.Shorten = styled.View`
  max-width: 50%;
`;
