import React from 'react';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import FastImage from 'react-native-fast-image';

import config from '../../config';
import * as T from '../components/Typography';
import { update } from 'draft-js/lib/DefaultDraftBlockRenderMap';


export default function MyResources(props) {
  const nav = Navi.useNavigation();
  const [allArticles, setAllArticles] = React.useState([]);
    
  React.useEffect(() => { getAllArticles(); }, []);

  return (
    <S.ScrollView >
      <S.Container>
        {allArticles?.map(getArticles)}
      </S.Container>
    </S.ScrollView>
  );


  function getArticles(article) {
    
    return(
      <S.Article key={article.id} onPress={() => nav.navigate('Edit.Article', article)}>
        <FastImage source={{uri: article.imageUrl}} style={{ width: 150, height: 150 }} />
        <S.ArticleTitle>
          <T.CM>{article.heading}</T.CM>
        </S.ArticleTitle>
      </S.Article>
    );
  }

  async function getAllArticles() {
    const articles = [];
    for (const id of config.MENTOR_ARTICLES){
      try{
        const PATH_URL = `${config.BASE_PATH}/api/content?editSingle=${id}`;
        const {article} = await (await fetch(PATH_URL)).json();

        const articleInfo = {
          heading: article.title,
          imageUrl: article.heroImage?.image?.url,
          id: id,
        };
        articles.push(articleInfo);
      } catch (err){
        console.log(err);
        Sentry.captureException(err);
      }
    }
    setAllArticles(articles)
  }
}


const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.Container = styled.View`
  flex: 1;
  padding: 0 0 30px 0;
`;

S.Article = styled.TouchableOpacity`
  flex: 1;
  margin: 20px 20px 0;
  flex-direction: row;
  background: ${p => p.theme.bg.overlay}; 
`;

S.ArticleTitle = styled.View`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px 15px 15px;
  width: 60%;
`;
