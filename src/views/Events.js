import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as T from '../components/Typography';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export default function Events(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ events, setEvents ] = React.useState();
  const next = React.useMemo(getUpcomingEvents, [events]);
  React.useEffect(() => { onGetEvents(); }, []);

  return (
    <S.ScrollView>
      {next?.map(getEvent)}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  function getEvent(elm) {

    return (
      <S.Container key={elm.sys.id}>
        <FastImage style={SS.img} source={{uri: elm.cardImage.url}} />
        <S.InfoContainer>
          <T.CMB>{dayjs(elm.startTime).format('ddd D MMM | h:mmA')} GMT</T.CMB>
        </S.InfoContainer>
      </S.Container>
    );
  }

  /**
   *
   *
   *
   */
  async function onGetEvents() {

    const PATH_URL = config.BASE_PATH + '/api/content';
    const opts = { headers: { JWT: auth.info.JWT } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setEvents(data);
  }

  /**
   *
   *
   *
   */
  function getUpcomingEvents() {

    if (!events) return;
    const collections = events.eventCollection.items.slice();
    return R.pipe(R.filter(isFuture), R.sort(oldFirst))(collections);

    /**
     *
     *
     */
    function isFuture(event) {
      const now = new Date().getTime();
      const init = new Date(event.startTime).getTime();
      return init >= now;
    }

    /**
     *
     *
     */
    function oldFirst(a, b) {
      const aTime = new Date(a.startTime).getTime();
      const bTime = new Date(b.startTime).getTime();
      return aTime - bTime;
    }
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: { width: 140, height: 140 }
});


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView`
  padding-top: 10px;
`;

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-width: 1px;
  border-color: rgb(242, 231, 223);
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: rgb(255, 255, 255);
`;

S.InfoContainer = styled.View`
  margin-left: 10px;
`;
