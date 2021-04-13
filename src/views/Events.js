import React from 'react';
import styled from 'styled-components/native';
import RN, { StyleSheet, RefreshControl } from 'react-native';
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
import EventCard from '../components/Event.Card';


/**
 *
 *
 *
 *
 */
export default function Events(props) {

  const navigation = Nav.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ events, setEvents ] = React.useState();
  React.useEffect(() => { onGetEvents(); }, []);

  return (
    <S.ScrollView refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
      {events?.slice(0, 9)?.map(e => (
        <EventCard key={e.id} {...e} />
      ))}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onRefresh() {
    setIsRefresh(true);
    await onGetEvents(true);
    setIsRefresh(false);
  }

  /**
   *
   *
   *
   */
  async function onGetEvents(skipCache) {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_EVENTS);
    if (maybeCache && !skipCache) return RN.unstable_batchedUpdates(() => {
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
}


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
