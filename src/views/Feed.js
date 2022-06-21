import React from 'react';
import styled from 'styled-components/native';
import * as R from 'ramda';
import analytics from '@react-native-firebase/analytics';

import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import WhatsYourMind from '../components/WhatsYourMind';
import PrivacyModal from '../components/PrivacyModal';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';
import ToDoCheckList from '../components/ToDoCheckList';
import PromoBanner from '../components/PromoBanner';



export default function Feed() {

  const pinActivities = H.usePinActivities();
  const { store, isLoading, onRefresh, onNext } = H.useStreamFeed('public', 'base');
  const activities = getCurrActivities();

  return (
    <>
      <PrivacyModal/>
      <S.FlatList
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={<Placeholders />}
        onEndReached={onNext}
        onEndReachedThreshold={0.8}
        refreshing={isLoading}
        onRefresh={refreshFeed}
        data={activities}
        renderItem={renderItem}
        keyExtractor={e => e.id}
      />
    </>
  );


  async function refreshFeed(){
    await analytics().logEvent('User', {
      action: 'Refresh Feed',
    });
    onRefresh();
  }

  function renderHeader() {

    return (
      <S.Header>
        <ToDoCheckList />
        <U.Space height={5} />
        <PromoBanner page="feed" />
        <WhatsYourMind toFeed={'public:base'} />
        <U.Space height={5} />
      </S.Header>
    );
  }


  function getCurrActivities() {

    if (isLoading || !pinActivities || !store?.results) return [];
    const ids = R.pluck('id', pinActivities);
    const currStore = store?.results?.filter(elm => !ids.includes(elm.id));
    return pinActivities?.concat(currStore);
  }


  function renderItem(elm) {

    // if (idx > 0 && idx % 2 === 0) {
    //   acc.push(<FeedCarousel key={idx} />);
    // }

    const subProps = { isShort: true, ...elm.item };
    return <Activity {...subProps} />;
  }
}



const S = {};


S.FlatList = styled.FlatList.attrs(() => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 0,
  }],
}))`
  flex: 1;
`;

S.Header = styled.View`

`;
