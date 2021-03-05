import React from 'react';
import styled from 'styled-components/native';
import * as stream from 'getstream';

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

    try {
      const PATH_URL = config.BASE_PATH + '/api/stream';
      const opts = { headers: { JWT: auth.info.JWT } };
      const { feedToken, feedKey, app } = await (await fetch(PATH_URL, opts)).json();
      const client = stream.connect(feedKey, feedToken, app);
      const params = { limit: 30, reactions: { recent: true, counts: true } };
      const data = await client.feed('public', 'base').get(params);
      setFeed(data?.results);
    } catch(error) {
      console.log(`error`, error);
    }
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
