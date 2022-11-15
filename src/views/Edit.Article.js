import React from 'react';
import styled from 'styled-components/native';
import * as Recoil from 'recoil';
import {StyleSheet, Dimensions, ActivityIndicator, Linking, Share} from 'react-native';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as h from '../utils/hooks';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import {BasicHeader} from '../components/Header';
import Button from '../components/Button';
import * as theme from '../components/Theme';
import PromoBanner from '../components/PromoBanner';

const MONEY_CATEGORIES = [
  'Investing',
  'Budgeting',
  'Raising Capital',
  'Debt',
  'Money',
];


export default function EditArticle(props) {

  const params = props.route.params;
  const userState = Recoil.useRecoilValue(A.userState);
  const pageRef = React.useRef(null);
  const [article, setArticle] = React.useState(params.articleSlug ? {} : params);
  const [isFollowing, toggleFollow] = h.useToggleEdit('authors', article?.author?.id, article?.author?.name);
  const [isSaved, toggleSave] = h.useToggleEdit('articles', article?.id, article?.title);
  const datePublished = article?.firstPublished ? dayjs.unix(article.firstPublished).format('DD MMMM YYYY').toUpperCase() : '';
  const topic = article?.topic?.toUpperCase();

  React.useEffect(() => {getData();}, [params.id, params.articleSlug]);

  return (
    <S.Container>
      <BasicHeader {...props} name={u.trimStr(params.title, 25)} />
      <S.Article ref={pageRef}>
      <PromoBanner page="article" />
        <S.Info>
          <SA.Row>
            <T.CM>{topic}</T.CM>
            <U.Space width={20} />
            <T.CM weight={500}>{datePublished}</T.CM>
            <U.Space width={100} />
            <S.IconWrapper onPress={() => shareEvent()}>
              <I.Share />
            </S.IconWrapper>
            <SA.Save onPress={toggleSave}>
              <I.Bookmark fill={isSaved ? theme.colours.teal : 'rgb(242, 231, 223)'} />
              <U.Space width={5} />
              <T.CM weight={500}>{isSaved ? 'Saved' : 'Save'}</T.CM>
            </SA.Save>
          </SA.Row>
          <SA.Title>
            <T.H3>{article?.title}</T.H3>
          </SA.Title>
          {article?.author && (
            <SA.Row>
              <FastImage style={SS.author} source={{uri: article?.author?.imageSrc}} />
              <SA.Author>
                <T.CL numberOfLines={1}>{article?.author?.name}</T.CL>
                <U.Space height={6} />
                <T.CM weight={500}>{article?.author?.jobTitle}</T.CM>
              </SA.Author>
              <SA.Button isSecondary={isFollowing} onPress={toggleFollow}>
                {isFollowing ? 'Following' : 'Follow'}
              </SA.Button>
           </SA.Row>
          )}
        </S.Info>
        <FastImage style={SS.hero} source={{uri: article?.heroImage?.image?.url}} />
        <SA.Body>
          {article?.bodyCollection?.items?.map(getArticleContent) || <S.ActivityIndicator />}
          {MONEY_CATEGORIES.includes(article?.topic) && moneyDisclaimer()}
        </SA.Body>
        {article?.trending?.length && <Trending />}
      </S.Article>
    </S.Container>
  );


  async function getData() {
    pageRef.current.scrollTo({y: 0, animated: true});

    try {
      const PATH_URL = params.articleSlug
      ? `${config.BASE_PATH}/api/content?editArticleSlug=${params.articleSlug}`
      : `${config.BASE_PATH}/api/content?editSingle=${params.id}`;

      const data = await (await fetch(PATH_URL)).json();
      const fbArticleData = await f.list('articles');
      const fbAuthorData = await f.list('authors');
      await f.readArticle(params, userState);

      setArticle(addFbInfo());


      function addFbInfo() {

        const fbArticle = fbArticleData.find(a => a.id === data.article.sys?.id);
        const fbAuthor = fbAuthorData.find(a => a.email === data.article.author);

        return {...data.article, ...fbArticle, author: fbAuthor || null};
      }
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }


  function getArticleContent(content, idx) {

    console.log('content', content.__typename);

    switch (content.__typename) {
      case 'Subheading':      return getHeading();
      case 'Paragraph':       return content.paragraph?.json?.content.map(getRichText);
      case 'Quote':           return getQuote();
      case 'ImageSingle':     return getImageSingle();
      case 'ImageDouble':     return getImageDouble();
      default:                return null;
    }


    function getHeading() {

      return (
        <SA.Block key={content.subheading}>
          <T.H4>{content.subheading.trim()}</T.H4>
        </SA.Block>
      );
    }


    function getRichText(elm, idx) {

      const paragraphContent = elm?.content?.map(formatNodes);
      const key = paragraphContent[0] + idx;

      return (
        <SA.Paragraph key={key}>
          <T.CL opacity={0.8}>{paragraphContent}</T.CL>
        </SA.Paragraph>
      );


      function formatNodes(elm) {

        switch (elm.nodeType) {
          case 'text': return elm.value;
          case 'hyperlink':
            const {uri} = elm.data;
            const {value} = elm.content[0];
            return <T.CL weight={'bold'} opacity={1} onPress={() => Linking.openURL(uri)} key={uri}>{value}</T.CL>;
          default: return null;
        }
      }
    }


    function getQuote() {

      return (
        <SA.Block key={content.quote}>
          <T.CXL>{content.quote.trim()}</T.CXL>
          <U.Space height={10} />
          <T.CM>{content.attribution?.trim()}</T.CM>
        </SA.Block>
      );
    }


    function getImageSingle() {

      return (
        <SA.Block key={content?.image?.url}>
          <FastImage style={SS.img} source={{uri: content?.image?.url}} />
          <T.CS>{content.caption}</T.CS>
        </SA.Block>
      );
    }


    function getImageDouble() {

      return (
        <SA.Block key={content.image1.url}>
          <FastImage style={SS.img} source={{uri: content.image1.url}} />
          <T.CS>{content.caption1}</T.CS>
          <U.Space height={40} />
          <FastImage style={SS.img} source={{uri: content.image2.url}} />
          <T.CS>{content.caption2}</T.CS>
        </SA.Block>
      );
    }
  }


  function moneyDisclaimer() {

    return (
      <>
        <SA.Block>
          <T.H4>Disclaimer</T.H4>
        </SA.Block>
        <SA.Paragraph>
          <T.CL opacity={0.8}>
            AllBright cannot guarantee that all of the information provided
            in this video or article is accurate. Use the information provided
            on our website at your own risk. If you wish to make an investment
            you should seek independent financial advice before doing so, and
            ensure that you have carried out your own research on the product
            or company that you are investing in. Any advice provided is not
            tailored to anyone’s individual situation, as each individual is in
            a different situation. AllBright does not accept any liability
            whatsoever for any action taken or losses incurred as a result of
            the information provided on our site.
          </T.CL>
        </SA.Paragraph>
      </>
    );
  }

  function Trending() {

    return (
      <SA.Block>
        <T.H3 style={{marginLeft: 16}}>Trending</T.H3>
        <ST.Container horizontal showsHorizontalScrollIndicator={false}>
          {params.trending.map(e => <Card key={e.id} {...e} img="card" />)}
        </ST.Container>
      </SA.Block>
    );


    function Card(props) {

      const nav = Navi.useNavigation();
      if (props.id === article.id) return null;
      const topic = props.topic.toUpperCase();
      const byAuthor = `BY ${u.trimStr(props.author?.name, 16)?.toUpperCase()}`;
      const minsToRead = `${Math.round(props.wordCount / 200)} MIN READ`;
      const datePublished = dayjs.unix(props.firstPublished).format('DD MMMM YYYY').toUpperCase();

      return (
        <ST.Card onPress={() => nav.navigate('Edit.Article', props)} carousel={props.carousel}>
          <FastImage style={SS[props.img]} source={{uri: props.heroImage.image.url}} />
          <ST.Info>
            <SA.Row>
              <T.CM>{topic}</T.CM>
              <U.Space width={20} />
              <T.CM weight={500}>{datePublished}</T.CM>
            </SA.Row>
            <U.Space height={10} />
            <T.CXL numberOfLines={3}>{props.title}</T.CXL>
            <U.Space height={10} />
            <SA.Row>
              <T.CM weight={500}>{byAuthor}</T.CM>
              <U.Space width={20} />
              <T.CM weight={500}>{minsToRead}</T.CM>
            </SA.Row>
          </ST.Info>
        </ST.Card>
      );
    }
  }


  async function shareEvent() {
    const MESSAGE = [
      'Check out this article from AllBright:',
      `https://www.allbrightcollective.com/edit/articles/${params.url}`,
    ].join('\n\n');

    const result = await Share.share({message: MESSAGE});
    if (result.action === Share.dismissedAction) return;
    if (!result.activityType) return;
    return;
  }
}


const SS = StyleSheet.create({
  hero: {width: Dimensions.get('window').width, height: Dimensions.get('window').width},
  author: {width: 50, height: 50, borderRadius: 25, marginRight: 10},
  img: {width: Dimensions.get('window').width - 32, height: 450, marginBottom: 10},
  card: { width: 300, height: 300},
});



const S = {};

S.Container = styled.View`
`;

S.Info = styled.View`
  padding: 40px 16px;
`;

S.Article = styled.ScrollView`
  margin-bottom: 100px;
`;

S.ActivityIndicator = styled(ActivityIndicator)`
  margin: 20px 0 800px;
`;

S.IconWrapper = styled.TouchableOpacity`
`;


const SA = {};

SA.Save = styled.TouchableOpacity`
  align-items: center;
  flex-direction: row;
  margin-left: auto;
  width: 80px;
`;

SA.Author = styled.View`
  justify-content: center;
  margin-right: 10px;
  flex: 1;
`;

SA.Row = styled.View`
  align-items: center;
  flex-direction: row;
`;

SA.Button = styled(Button)`
  margin: 0 10px 0 auto;
  width: 120px;
`;

SA.Body = styled.View`
  padding: 16px;
`;

SA.Block = styled.View`
  margin: 30px 0 20px;
`;

SA.Title = styled.View`
  margin: 30px 0 40px;
`;

SA.Paragraph = styled.View`
  margin-bottom: 20px;
`;


const ST = {};

ST.Container = styled.ScrollView`
  margin: 16px 0;
  padding-left: 16px;
`;

ST.Info = styled.View`
  padding: 20px 0;
`;

ST.Card = styled.TouchableOpacity`
  margin-right: 32px;
  width: 300px;
`;
