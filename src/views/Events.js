import React from 'react';
import styled from 'styled-components/native';
import RN, { RefreshControl } from 'react-native';
import dayjs from 'dayjs';

import config from '../../config';
import * as f from '../utils/firebase';
import * as I from '../components/Icons';
import * as firebase from '../utils/firebase';
import EventCard from '../components/Event.Card';



export default function Events() {

  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ searchText, onChangeText ] = React.useState();
  const [ events, setEvents ] = React.useState();
  const [ filteredEvents, setFilteredEvents ] = React.useState();
  React.useEffect(() => { onGetEvents(); }, []);
  React.useEffect(onSearchChange, [searchText]);

  return (
    <S.ScrollView refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
      <S.SearchContainer>
        <S.SearchInput onChangeText={onChangeText} value={searchText} />
        {!!searchText && (
          <S.SearchClose onPress={() => onChangeText()}>
            <I.Cross />
          </S.SearchClose>
        )}
      </S.SearchContainer>
      {isLoading && <S.ActivityIndicator />}
      { filteredEvents?.slice(0, 50)?.map(e => (
        <EventCard key={e.id} {...e} />
      ))}
    </S.ScrollView>
  );



  async function onRefresh() {
    setIsRefresh(true);
    await onGetEvents(true);
    setIsRefresh(false);
  }


  async function onGetEvents() {

    const query = {
      where: {
        fieldFilter: {
          op: 'GREATER_THAN',
          field: {fieldPath: 'startTime'},
          value: {integerValue: dayjs().unix() - 3600}, // show ongoing events
        },
      },
      orderBy: [
        {
          field: {fieldPath: 'startTime'},
          direction: 'ASCENDING',
        },
        {
          field: {fieldPath: '__name__'},
          direction: 'ASCENDING',
        },
      ],
    };

    const data = await firebase.query('events', query);
    setEvents(data.filter(e => e.status !== 'DRAFT'));
    setFilteredEvents(data.filter(e => e.status !== 'DRAFT'));
  }

  function onSearchChange() {
    if (!searchText || searchText.length < 3) setFilteredEvents(events);
    else {
      setIsLoading(true);
      const id = setTimeout(async () => {
        let copy = [...events];
        copy = copy.filter(isSearchTerm);
        copy = copy.sort(oldestFirst);
        setIsLoading(false);

        RN.unstable_batchedUpdates(() => {
          setFilteredEvents(copy);
          setIsLoading(false);
        });
      }, 100);

      return () => { clearTimeout(id); setIsLoading(false); };
    }


    function oldestFirst(a, b) {
      return a.startTime - b.startTime;
    }

    function isSearchTerm(event) {
      const title = event.title.toLowerCase();
      return title.includes(searchText.toLowerCase());
    }
  }
}



const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  padding-top: 10px;
`;


S.SearchContainer = styled.View`
  position: relative;
  padding-bottom: 10px;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search Events...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-horizontal: 15px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-width: 1px;
`;

S.SearchClose = styled.TouchableOpacity`
  z-index: 1;
  right: 25px;
  top: 17px;
  position: absolute;
  width: 25px;
  height: 25px;
  border-radius: 20px;
  background: ${p => p.theme.bg.due};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;


S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({

}))`
  margin-top: 20px;
`;