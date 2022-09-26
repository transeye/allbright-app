import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { RefreshControl } from 'react-native';
import dayjs from 'dayjs';

import * as A from '../atoms';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as firebase from '../utils/firebase';
import CONTENT_TAGS from '../utils/content-tags';
import EventCard from '../components/Event.Card';
import Filter from '../components/Filter';
import PromoBanner from '../components/PromoBanner';


export default function Events(props) {

  const userState = Recoil.useRecoilValue(A.userState);
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ searchText, onChangeText ] = React.useState(props.route.params?.search);
  const [ selectedTags, setSelectedTags ] = React.useState([]);
  const [ events, setEvents ] = React.useState();
  const [ filteredEvents, setFilteredEvents ] = React.useState();
  const [ showAccessEvents, setShowAccessEvents ] = React.useState(false);

  React.useEffect(() => { onGetEvents(); }, []);
  React.useEffect(onFilterChange, [searchText, showAccessEvents, events, selectedTags]);
  React.useEffect(() => {
    const getEventData = async () => {
      if (props.route.params?.search) {
        onChangeText(props.route.params.search);
        onFilterChange();
      }
    };
    getEventData();
  }, [props.route.params]);

  const filterProps = {
    list: CONTENT_TAGS,
    value: selectedTags,
    onSelect: setSelectedTags,
  }

  return (
    <>
      <Filter {...filterProps}/>
      <S.ScrollView refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
        <PromoBanner page="events" />
        <S.SearchContainer>
          <S.SearchInput onChangeText={onChangeText} value={searchText} />
          {!!searchText && (
            <S.SearchClose onPress={() => onChangeText()}>
              <I.Cross />
            </S.SearchClose>
          )}
        </S.SearchContainer>
        {!userState.isClub &&
          <S.TickBoxWrapper>
            <S.TickBox
              onPress={() => setShowAccessEvents(!showAccessEvents)}
              showAccessEvents={showAccessEvents}
            >
            {showAccessEvents && <I.Tick color={'white'} height={'27px'} width={'27px'}/>}
            </S.TickBox>
            <T.CM>Only show events available with my membership</T.CM>
          </S.TickBoxWrapper>
        }
        {isLoading && <S.ActivityIndicator />}
        <ShowEvents/>
      </S.ScrollView>
    </>
  );


  function ShowEvents() {

    if (filteredEvents?.length === 0) return <S.NoMatches>Unfortunately, there are no events matching your search! Please update your search criteria and try again.</S.NoMatches>;
    return (
      <>
        {filteredEvents?.slice(0, 100)?.map(getEvent)}
      </>
    )
  }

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
    const liveData = data.filter(e => e.status !== 'DRAFT');
    setEvents(liveData);
    setFilteredEvents(liveData);
  }


  function onFilterChange() {
    if (!events) return;
    let unsearchedEvents = events;
    if (showAccessEvents) unsearchedEvents = unsearchedEvents.filter(isAvailableToMe);
    if (selectedTags.length > 0 ) unsearchedEvents = unsearchedEvents.filter(event => event.tags?.some(tag => selectedTags.includes(tag)));
    if (!searchText || searchText.length < 3) setFilteredEvents(unsearchedEvents);
    else {
      setIsLoading(true);
      const id = setTimeout(async () => {
        let copy = [...unsearchedEvents];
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


  function getEvent(props, index) {

    const isExclusive = !!props.exclusiveGroups?.length;
    const userHasAccess = props.exclusiveGroups?.some(group => userState.groups?.includes(group));
    if (isExclusive && !userHasAccess) return null;

    const showLock = !isAvailableToMe(props);

    const subProps = {
      key: props.id,
      index: index,
      ...props,
    };

    return <EventCard showLock={showLock} {...subProps} />;
  }

  
  function isAvailableToMe(props) {

    if (props.isFree) return true;

    switch (props.memberAccess) {
      case 'REGISTERED': return true;
      case 'CLUB': return userState.isClub;
      default: return userState.isPaid;
    }
  }
}



const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
`;

S.SearchContainer = styled.View`
  position: relative;
  padding-top: 10px;
  padding-bottom: 10px;
`;

S.TickBoxWrapper = styled.View`
  align-items: center;
  display: flex;
  flex-direction: row;
  padding: 10px 0 18px 17px;
`;

S.TickBox = styled.TouchableOpacity`
  background-color: ${p => p.showAccessEvents ? '#77C8C3' : p.theme.bg.overlay};
  border: ${p => p.showAccessEvents ? 'none' : 'solid 0.5px #C1BBB6'};
  display: flex;
  height: 27px;
  margin-right: 12px;
  width: 27px;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search events...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-horizontal: 15px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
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
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({

}))`
  margin-top: 20px;
`;

S.NoMatches = styled(T.CMB)`
  padding: 10px 20px;
`