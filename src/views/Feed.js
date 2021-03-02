import React from 'react';
import styled from 'styled-components/native';
import * as stream from 'getstream';

import config from '../../config';
import * as T from '../components/Typography';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';


/**
 *
 *
 *
 */
const JWT = [
  'eyJhbGciOiJSUzI1NiIsImtpZCI6InRCME0yQSJ9.',
  'eyJpc3MiOiJodHRwczovL3Nlc3Npb24uZmlyZWJhc2UuZ29vZ2xlLmNvbS9kZWxldGUtMTRiZDgiLCJpc1BhaWQiOnRydWUsImltYWdlU3JjIjoiaHR0cHM6Ly9maXJlYmFzZXN0b3JhZ2UuZ29vZ2xlYXBpcy5jb20vdjAvYi9kZWxldGUtMTRiZDguYXBwc3BvdC5jb20vby8wMDAwLW1lLmpwZWc_YWx0XHUwMDNkbWVkaWFcdTAwMjZ0b2tlblx1MDAzZGY3NzVjMGI1LTk1MWUtNDJhNS1iMjM1LTg4YzgwYzY1YjdlZCIsImxvY2F0aW9uIjoiVW5pdGVkIEtpbmdkb20iLCJsaW5rZWRpbiI6IiIsInRhbGtBYm91dCI6IiIsImluaXRzIjoiQlMiLCJjb21wYW55IjoiIiwic3RyaXBlSWQiOiJjdXNfSXRKblhqSkVQanJ0ZmkiLCJqb2JMZXZlbCI6IiIsImxhc3ROYW1lIjoiU2h5dGkiLCJpc0ZlbWFsZSI6ZmFsc2UsImluZHVzdHJ5IjoiIiwiZ29hbHMiOiIiLCJlbWFpbCI6ImJlc2FydHNoeXRpQGdtYWlsLmNvbSIsImZpcnN0TmFtZSI6IkJlc2FydCIsImFib3V0TWUiOiJIZWxsbywgV29ybGQiLCJjb3Vyc2VzIjpbImRZZ1E1d0kyUnl0c0dsT0hiV3BMMiIsIjNOU2l1MjJNODZ5NUtHeWU5Z2VjM0MiXSwiaWQiOiJacUp4VnJEdVgxaFRTV3hsZE9BNWNxQW5OT2wxIiwid2Vic2l0ZSI6IiIsIndhbnRzTmV3cyI6ZmFsc2UsIm5hbWUiOiJCZXNhcnQgU2h5dGkiLCJqb2JUaXRsZSI6IkRldmVsb3BlciIsImluc3RhZ3JhbSI6IiIsImNpdHkiOiJMb25kb24iLCJhdWQiOiJkZWxldGUtMTRiZDgiLCJhdXRoX3RpbWUiOjE2MTQ0Njc2MDUsInVzZXJfaWQiOiJacUp4VnJEdVgxaFRTV3hsZE9BNWNxQW5OT2wxIiwic3ViIjoiWnFKeFZyRHVYMWhUU1d4bGRPQTVjcUFuTk9sMSIsImlhdCI6MTYxNDQ2NzYwNiwiZXhwIjoxNjE0ODk5NjA2LCJlbWFpbF92ZXJpZmllZCI6ZmFsc2UsImZpcmViYXNlIjp7ImlkZW50aXRpZXMiOnsiZW1haWwiOlsiYmVzYXJ0c2h5dGlAZ21haWwuY29tIl19LCJzaWduX2luX3Byb3ZpZGVyIjoicGFzc3dvcmQifX0.qEKJGBXgWwXEKM8PBUKAXsjovL6PtTbRl8aF6QyO7fcIhi9mNl3kDV7Ng4Hfqzchu9jifr7jmM6seCRkx1yZtV0XHXfwwzK2_6WTIaYQV4VKr95tCypB2ZkzdskjbPDcrOgghVtpqhIX493GfjStBs7lMZk4dNRk_dhNrDeo9UO_bsVNVc9ENKnrbUTLrBY0Hj5OWeIcH-SUf-ctIg5Emig3q3Ad0LTSyzMTt-f1E91IovGPrqO3mMRIfa6PoVOjGr-Zw8hQNy0RZbehKDTAIwcDAMiYIsfmF0pRwrAoVGHbpryGFtfft1kmRvAFIWPa1oCXjVqDcAMMXYmdbqpPhw'
].join('');


/**
 *
 *
 *
 */
export default function Feed(props) {

  const [ feed, setFeed ] = React.useState();
  React.useEffect(() => { getFeed(); }, []);
  console.log(`feed`, feed);

  return (
    <S.Container>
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
      const opts = { headers: { JWT } };
      const { feedToken, feedKey, app } = await (await fetch(PATH_URL, opts)).json();
      console.log(`feedToken`, feedToken);
      console.log(`feedKey`, feedKey);
      console.log(`app`, app);
      console.log(`stream`, stream);
      const client = stream.connect(feedKey, feedToken, app);
      const params = { limit: 30, reactions: { recent: true, counts: true } };
      const data = await client.feed('public', 'base').get(params);
      // setFeed(data?.results);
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

    const subProps = { key: elm.id, ...elm };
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
  /* display: flex;
  justify-content: center;
  align-items: center; */
`;
