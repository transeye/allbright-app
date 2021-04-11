import React from 'react';
import styled from 'styled-components/native';
import RN, { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';


/**
 *
 *
 *
 *
 */
export default function Events(props) {

  const navigation = Nav.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ events, setEvents ] = React.useState();
  React.useEffect(() => { onGetEvents(); }, []);

  return (
    <S.ScrollView>
      {events?.slice(0, 9)?.map(getEvent)}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onGetEvents() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_EVENTS);
    if (maybeCache) return RN.unstable_batchedUpdates(() => {
      setIsLoading(false);
      setEvents(JSON.parse(maybeCache));
    });

    const query = {
      where: {
        fieldFilter: {
          op: 'GREATER_THAN',
          field: {fieldPath: 'startTime'},
          value: {integerValue: dayjs().unix()}
        }
      },
      orderBy: [
        {
          field: {fieldPath: 'startTime'},
          direction: 'ASCENDING'
        },
        {
          field: {fieldPath: '__name__'},
          direction: 'ASCENDING'
        }
      ]
    };

    const data = await firebase.query('events', query);
    RN.unstable_batchedUpdates(() => {
      setEvents(data);
      setIsLoading(false);
    });

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(c.CACHE_EVENTS, writeCache);
  }

  /**
   *
   *
   *
   */
  function getEvent(elm) {

    const subProps = {
      key: elm.id,
      onPress: () => navigation.push('Event', elm),
    };

    return (
      <S.Container {...subProps}>
        <FastImage style={SS.img} source={{uri: elm.cardImage}} />
        <S.InfoContainer>
          <T.C color={'rgb(6, 189, 182)'}>
            {dayjs.unix(elm.startTime).format('ddd D MMM | h:mmA')} GMT
          </T.C>
          <U.Space height={5} />
          <T.CMB numberOfLines={3}>
            {elm.title}
          </T.CMB>
          <S.SubInfo>
            <I.Location />
            <T.CS>
              {elm.location}
            </T.CS>
            <T.CS opacity={1} style={{marginLeft: 'auto'}}>
              {elm.attendees.length} going
            </T.CS>
          </S.SubInfo>
        </S.InfoContainer>
      </S.Container>
    );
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

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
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
