import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import EventCard from '../components/Event.Card';


/**
 *
 *
 *
 */
export default function MyEvents(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ events, setEvents ] = React.useState();
  React.useEffect(() => { getMyEvents(); }, []);

  return (
    <S.ScrollView>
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
  async function getMyEvents() {

    const { events = [] } = await firebase.get('users', userState.id);
    const maybeCache = await AsyncStorage.getItem(c.CACHE_EVENTS);
    const currEvents = JSON.parse(maybeCache).filter(elm => events.includes(elm.id));
  // console.log(`currEvents`, JSON.stringify(currEvents, null, 2));
    setEvents(currEvents);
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
