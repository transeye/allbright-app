import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
const KEY = '@EVENTS';


/**
 *
 *
 *
 */
export default function Events(props) {

  const navigation = Nav.useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const [ events, setEvents ] = React.useState();
  const next = React.useMemo(getUpcomingEvents, [events]);
  React.useEffect(() => { onGetEvents(); }, []);

  return (
    <S.ScrollView>
      {next?.slice(0, 4)?.map(getEvent)}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onGetEvents() {

    const maybeCache = await AsyncStorage.getItem(KEY);
    if (maybeCache) setEvents(JSON.parse(maybeCache));

    const PATH_URL = config.BASE_PATH + '/api/content?events=true';
    const opts = { headers: { JWT: auth.info.JWT } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setEvents(data);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(KEY, writeCache);
  }

  /**
   *
   *
   *
   */
  function getEvent(elm) {

    const subProps = {
      key: elm.sys.id,
      onPress: () => navigation.push('Event', elm),
    };

    return (
      <S.Container {...subProps}>
        <FastImage style={SS.img} source={{uri: elm.cardImage.url}} />
        <S.InfoContainer>
          <T.C color={'rgb(6, 189, 182)'}>
            {dayjs(elm.startTime).format('ddd D MMM | h:mmA')} GMT
          </T.C>
          <U.Space height={5} />
          <T.CMB numberOfLines={3}>
            {elm.title}
          </T.CMB>
          <S.SubInfo>
            <Icons.Location />
            <T.CS opacity={1} color={'rgb(6, 189, 182)'}>
              {elm.location}
            </T.CS>
            <T.CS opacity={1} style={{marginLeft: 'auto', color: 'black'}}>
              {Math.floor(Math.random() * 100)} going
            </T.CS>
          </S.SubInfo>
        </S.InfoContainer>
      </S.Container>
    );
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
  align-items: stretch;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.InfoContainer = styled.View`
  width: 100%;
  margin-left: 10px;
  padding-right: 10px;
  padding-top: 10px;
  flex-grow: 1;
  flex-shrink: 1;
`;

S.SubInfo = styled.View`
  margin-top: auto;
  margin-bottom: 10px;
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
`;
