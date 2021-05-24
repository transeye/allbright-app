import React from 'react';
import styled from 'styled-components/native';
import RN, { RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as c from '../constants';
import * as f from '../utils/firebase';
import * as T from '../components/Typography';
import EventCard from '../components/Event.Card';


/**
 *
 *
 *
 */
export default function OnDemand(props) {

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
  async function onGetEvents() {

    const data = await f.onFetchOnDemandEvents();
    setEvents(data.sort(byTime));
  }

  /**
   *
   *
   *
   */
  async function onRefresh() {

    const data = await f.onFetchOnDemandEvents();
    setEvents(data.sort(byTime));
  }

  /**
   *
   *
   *
   */
  function byTime(a, b) {
    return Number(b.startTime) - Number(a.startTime);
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
