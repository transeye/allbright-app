import React from 'react';
import styled from 'styled-components/native';
import RN, { RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';

import * as c from '../constants';
import * as firebase from '../utils/firebase';
import config from '../../config';
import * as stream from '../utils/stream';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import WhatsYourMind from '../components/WhatsYourMind';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';
import SisterBanner from '../components/SisterBanner';
import ToDoCheckList from '../components/ToDoCheckList';


/**
 *
 *
 *
 *
 */
export default function Feed(props) {

  const [ feed, setFeed ] = React.useState();
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  React.useEffect(() => { getFeed(); }, []);

  return (
    <S.ScrollView refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
      <ToDoCheckList />
      <U.Space height={5} />
      <WhatsYourMind toFeed={'public:base'} />
      {/* <SisterBanner noLine={true} /> */}
      <U.Space height={5} />
      {feed?.reduce(getSingleFeed, []) ?? <Placeholders />}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onRefresh() {
    setIsRefresh(true);
    await getFeed();
    setIsRefresh(false);
  }

  /**
   *
   *
   *
   */
  async function getFeed() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_FEED);
    if (maybeCache) setFeed(JSON.parse(maybeCache));

    const data = await stream.getPublic('base');
    setFeed(data?.results);

    if (!data?.results) return;
    const writeCache = JSON.stringify(data?.results);
    await AsyncStorage.setItem(c.CACHE_FEED, writeCache);
  }

  /**
   *
   *
   *
   */
  function getSingleFeed(acc, elm, idx) {

    // if (idx > 0 && idx % 2 === 0) {
    //   acc.push(<FeedCarousel key={idx} />);
    // }

    const subProps = { key: elm.id, isShort: true, ...elm };
    acc.push(<Activity {...subProps} />);
    return acc;
  }
}


/**
 *
 *
 *
 */
const S = {};


S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 15
  }]
}))`
  flex: 1;
`;
