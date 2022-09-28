import React from 'react';
import RN, {StyleSheet, Dimensions, ActivityIndicator} from 'react-native';
import styled from 'styled-components/native';
import analytics from '@react-native-firebase/analytics';
import dayjs from 'dayjs';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import * as Recoil from 'recoil';
import * as Sentry from '@sentry/react';

import config from '../../config';
import CONTENT_TAGS from '../utils/content-tags';
import * as A from '../atoms';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import Filter from '../components/Filter';


export function All(props) {

  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ articles, setArticles ] = React.useState({});
  const [ searchText, onChangeText ] = React.useState(props.route.params?.search);
  const [ selectedTags, setSelectedTags ] = React.useState([]);
  const [ filteredArticles, setFilteredArticles ] = React.useState([]);
  const searchTextExists = searchText?.length >= 3; 

  React.useEffect(() => {getData();}, []);
  React.useEffect(filterArticles, [searchText, articles, selectedTags]);
  React.useEffect(() => {
    const getArticleData = async () => {
      if (props.route.params?.search) {
        onChangeText(props.route.params.search);
        filterArticles();
      }
    };
    getArticleData();
  }, [props.route.params]);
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
        <S.SearchContainer>
          <S.SearchInput onChangeText={onChangeText} value={searchText} />
          {!!searchText && (
            <S.SearchClose onPress={() => onChangeText()}>
              <I.Cross />
            </S.SearchClose>
          )}
        </S.SearchContainer>
        {isLoading ? <S.ActivityIndicator /> :
          <>
            {selectedTags.length > 0 || searchTextExists ? 
              <FilteredResults/> : <AllContent/>
            }
          </>
        }
      </S.Container>
    </>
  );

  function FilteredResults() {

    if (filteredArticles?.length > 0) return filteredArticles?.map(e => <EditHorizontal key={e.sys.id} {...e} trending={articles.trending} img="sub" />);

    return <T.H4>Unfortunately, there are no articles matching your search. Please update your search criteria and try again.</T.H4>;
  }

  function AllContent() {

    return (
      <>
        <EditVertical {...articles.feature} trending={articles.trending} img="feature" />
        {articles.subFeatures.map(e => <EditHorizontal key={e.sys.id} {...e} trending={articles.trending} img="sub" />)}
        <S.Carousel>
          <T.H3 style={{marginLeft: 16}}>Trending</T.H3>
          <S.SubContainer horizontal showsHorizontalScrollIndicator={false}>
            {articles.trending.map(e => <EditVertical key={e.sys.id} {...e} trending={articles.trending}  img="carousel" />)}
          </S.SubContainer>
        </S.Carousel>
        {articles.sponsored.length > 0 && (
          <S.Carousel>
            <T.H3 style={{marginLeft: 16}}>From our Partners</T.H3>
            <S.SubContainer horizontal showsHorizontalScrollIndicator={false}>
              {articles.sponsored.map(e => <EditVertical key={e.sys.id} {...e} trending={articles.trending}  img="carousel" />)}
            </S.SubContainer>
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

    if (articleKeys.length === 0) return;
    setIsLoading(true);
    let unsearchedArticles = [articles.feature, ...articles?.more, ...articles?.sponsored, ...articles?.subFeatures, ...articles?.trending];
    if (selectedTags.length > 0 ) unsearchedArticles = unsearchedArticles.filter(filterArticles);
    if (!searchTextExists) setFilteredArticles(unsearchedArticles);
    else {
      const id = setTimeout(async () => {
        let copy = [...unsearchedArticles];
        copy = copy.filter(isSearchTerm);
        setIsLoading(false);

        RN.unstable_batchedUpdates(() => {
          setFilteredArticles(copy);
          setIsLoading(false);
        });
      }, 100);
      return () => { clearTimeout(id); setIsLoading(false); };
    }
    setIsLoading(false);

    function isSearchTerm(article) {
      const title = article.title.toLowerCase();
      return title.includes(searchText.toLowerCase());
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
            <T.H3>You have no {page} {content}</T.H3>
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
    <S.VerticalCard onPress={() => {
      nav.navigate('Edit.Article', props);
      onPress();
      }} isCarousel={props.img === 'carousel'}>
      <FastImage style={SS[props.img]} source={{uri: props.heroImage.image.url}} />
      <ArticleInfo {...props} />
    </S.VerticalCard>
  );
}


function EditHorizontal(props) {

  const nav = Navi.useNavigation();

  return (
    <S.HorizontalCard onPress={() => {
      nav.navigate('Edit.Article', props);
      onPress(props.title);
      }}>
      <FastImage style={SS[props.img]} source={{uri: props.heroImage.image.url}} />
      <ArticleInfo {...props} />
    </S.HorizontalCard>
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
    <S.Info>
      <S.Row>
        <S.Shorten>
          <T.CM numberOfLines={1}>{topic}</T.CM>
        </S.Shorten>
        <U.Space width={20} />
        <T.CM weight={500}>{datePublished}</T.CM>
      </S.Row>
      <U.Space height={10} />
      <T.CXL numberOfLines={3}>{props.title}</T.CXL>
      <U.Space height={10} />
      <S.Row>
        <S.Shorten>
        <T.CM weight={500} numberOfLines={1}>{byAuthor}</T.CM>
        </S.Shorten>
        <U.Space width={20} />
        <T.CM weight={500}>{minsToRead}</T.CM>
      </S.Row>
    </S.Info>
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
`;

S.SearchContainer = styled.View`
  position: relative;
  padding-top: 10px;
  padding-bottom: 10px;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search articles...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-bottom: 20px;
  margin-horizontal: 15px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-width: 1px;
`;

S.SearchClose = styled.TouchableOpacity`
  z-index: 1;
  right: 25px;
  top: 17px;
  position: absolute;
  width: 25px;
  height: 25px;
  border-radius: 20px;
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.ActivityIndicator = styled(ActivityIndicator)`
  margin: 100px 0;
`;

S.Carousel = styled.View`
  padding: 60px 0;
  margin: 0 -16px;
`;

S.SubContainer = styled.ScrollView`
  padding: 16px;
`;

S.VerticalCard = styled.TouchableOpacity`
  ${p => p.isCarousel ? `
    margin-right: 32px;
    width: 300px;
  ` : `
    min-height: 580px;
  `}
`;

S.HorizontalCard = styled.TouchableOpacity`
  align-items: center;
  flex-direction: row-reverse;
  height: 180px;
`;

S.Info = styled.View`
  flex: 1;
  padding: 20px 0;
`;

S.Row = styled.View`
  flex-direction: row;
`;

S.Shorten = styled.View`
  max-width: 50%;
`;
