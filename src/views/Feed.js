import React from 'react';
import styled from 'styled-components/native';
import * as stream from 'getstream';
import AsyncStorage from '@react-native-async-storage/async-storage';

import config from '../../config';
import * as T from '../components/Typography';
import WhatsYourMind from '../components/WhatsYourMind';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
const KEY = '@FEED';


/**
 *
 *
 *
 */
export default function Feed(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ feed, setFeed ] = React.useState();
  React.useEffect(() => { getFeed(); }, []);

  return (
    <S.Container showsVerticalScrollIndicator={false}>
      <WhatsYourMind />
      {feed?.reduce(getSingleFeed, []) ?? <Placeholders />}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getFeed() {

    const maybeCache = await AsyncStorage.getItem(KEY);
    if (maybeCache) setFeed(JSON.parse(maybeCache));

    const { STREAM_TOKEN, STREAM_KEY, STREAM_APP } = auth.info;
    const client = stream.connect(STREAM_KEY, STREAM_TOKEN, STREAM_APP);
    const params = { limit: 30, reactions: { recent: true, counts: true } };
    const data = await client.feed('public', 'base').get(params);
    setFeed(data?.results);

    const writeCache = JSON.stringify(data?.results);
    await AsyncStorage.setItem(KEY, writeCache);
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

S.Container = styled.ScrollView`
  flex: 1;
`;
