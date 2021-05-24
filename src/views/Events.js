import React from 'react';
import * as Recoil from 'recoil';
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
import * as A from '../atoms';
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
  const userState = Recoil.useRecoilValue(A.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ events, setEvents ] = React.useState();
  React.useEffect(() => { onGetEvents(); }, []);

  return (
    <S.ScrollView refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
      {events?.slice(0, 50)?.map(e => (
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
    setEvents(data.filter(isVisibleToMe));
    setIsLoading(false);;
  }

  /**
   *
   *
   *
   */
  function isVisibleToMe(evt) {

    switch (evt.memberAccess) {
      case "CLUB": return !!userState.isClub;
      case "CLUB PLUS": return !!userState.isClub;
      default: return true;
    }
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
