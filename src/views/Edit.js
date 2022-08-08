import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {StyleSheet, Dimensions, ActivityIndicator} from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import dayjs from 'dayjs';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import CONTENT_TAGS from '../utils/content-tags';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Sentry from '@sentry/react';
import Filter from '../components/Filter';


export function All() {

  const [articles, setArticles] = React.useState({});
  const [ selectedTags, setSelectedTags ] = React.useState([]);
  const [ filteredArticles, setFilteredArticles ] = React.useState([]);

  React.useEffect(filterArticles, [articles, selectedTags]);
  React.useEffect(() => {getData();}, []);
  const articleKeys = Object.keys(articles);

  const filterProps = {
    list: CONTENT_TAGS,
    value: selectedTags,
    onSelect: setSelectedTags,
  }

  if (!articleKeys.length || articleKeys.some(key => !articles[key])) return <S.ActivityIndicator />;

  return (
    <>
      <Filter {...filterProps}/>
      <S.Container showsVerticalScrollIndicator={false}>
        {selectedTags.length > 0 ? <FilteredResults/> : <AllContent/>}
      </S.Container>
    </>
  );

  function FilteredResults() {

    if (filteredArticles?.length > 0) return filteredArticles?.map(e => <EditHorizontal key={e.sys.id} {...e} trending={articles.trending} img="sub" />);

    return <T.H3>Unfortunately, there are no articles matching your search. Please update your search criteria and try again.</T.H3>;
  }

  function AllContent() {

    return (
      <>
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
      </>
    );
  }


  async function getData() {

    const PATH_URL = `${config.BASE_PATH}/api/content?edit=true`;

    try {
      const data = await (await fetch(PATH_URL)).json();
      setArticles(data);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  function filterArticles() {

    if (Object.keys(articles).length === 0) return;
    const allArticles = [articles.feature, ...articles?.more, ...articles?.sponsored, ...articles?.subFeatures, ...articles?.trending];
    
    setFilteredArticles(getFilteredArticles());

    function getFilteredArticles() {
      const noFilters = selectedTags.length === 0;
      if (noFilters) return articles;
      return allArticles.filter(filterArticles);
    }

    function filterArticles(article) {     
      const articleTags = article.contentfulMetadata.tags.map(tag => tag.name.split(': ')[1]);
      const contentMatch = articleTags?.some(tag => selectedTags.includes(tag));
      return contentMatch;
    }
  }
}


export function User(props) {

  const page = props.route.name.toLowerCase();
  const [articles, setArticles] = React.useState({});
  const [hasFetched, setHasFetched] = React.useState(false);
  const userState = Recoil.useRecoilValue(A.userState);
  const content = page === 'followed' ? 'authors' : 'articles';
  React.useEffect(() => {getData();}, [userState]);

  return (
    <S.Container showsVerticalScrollIndicator={false}>
      {
        hasFetched ? 
          articles.top?.id ? (
            <>
              <EditVertical {...articles.top} img="feature" />
              {articles.rest.map(e => <EditVertical key={e.sys.id} {...e} img="more" />)}
            </>
          ) : (
            <T.H2>You have no {page} {content}</T.H2>
          ) 
        : <S.ActivityIndicator />
        }
    </S.Container>
  );


  async function getData() {

    const CONDITIONS = {
      saved: userState.articles,
      followed: userState.authors,
      recommended: userState.goals,
    };

    try {
      const PATH_URL = `${config.BASE_PATH}/api/content?edit=${page}&condition=${CONDITIONS[page]}`;
      const data = await (await fetch(PATH_URL)).json();
      const [top, ...rest] = data;
      setHasFetched(true);
      return setArticles({top, rest});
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

S.ActivityIndicator = styled(ActivityIndicator)`
  margin: 100px 0;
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
