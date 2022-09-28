import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import * as c from '../constants';
import * as f from '../utils/firebase';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import EventCard from '../components/Event.Card';



export default function MyEvents(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ myEvents, setMyEvents ] = React.useState([]);
  const [ future, past ] = React.useMemo(getTimeSplit, [myEvents]);
  React.useEffect(() => { getMyEvents(); }, [userState.events]);
  if (isLoading) return <S.ActivityIndicator />;

  return (
    <S.ScrollView>
      {!R.isEmpty(future) && (
        <React.Fragment>
          <S.SectionContainer>
            <T.H5>Upcoming Events</T.H5>
          </S.SectionContainer>
          {future?.slice(0, 30)?.map(e => (
            <EventCard key={e.id} {...e} />
          ))}
        </React.Fragment>
      )}
      {!R.isEmpty(past) && (
        <React.Fragment>
          <S.Separator />
          <S.SectionContainer>
            <T.H5>Past Events</T.H5>
          </S.SectionContainer>
          {past?.slice(0, 30)?.map(e => (
            <EventCard key={e.id} {...e} />
          ))}
        </React.Fragment>
      )}
    </S.ScrollView>
  );


  async function getMyEvents() {

    const currUser = await f.get('users', userState.id);
    if (!currUser?.events) return setIsLoading(false);
    const currEvents = await Promise.all(currUser?.events?.map(id => f.get('events', id)))
    .catch((err) => {
      Sentry.captureException(err);
    });
    const data = currEvents?.filter(byHasInfo)?.sort(byRecentFirst);
    setMyEvents(data);
    setIsLoading(false);

    function byHasInfo(e) { return (e.location && e.description && e.title); }
    function byRecentFirst(a, b) { return Number(b.startTime) - Number(a.startTime); }
  }


  function getTimeSplit() {

    if (!myEvents) return [];
    return myEvents?.reduce((acc, elm) => {
      const isFuture = Number(elm.startTime) > dayjs().unix();
      isFuture ? acc[0].unshift(elm) : acc[1].push(elm);
      return acc;
    }, [[], []]);
  }
}



const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  padding-top: 10px;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 20px;
`;

S.SectionContainer = styled.View`
  padding: 0px 15px;
  margin-bottom: 10px;
`;

S.Separator = styled.View`
  width: 60%;
  margin: 15px auto;
  border-bottom-width: 3px;
  border-color: ${p => p.theme.bg.overlay};
`;
