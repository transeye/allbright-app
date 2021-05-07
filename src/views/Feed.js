import React from 'react';
import styled from 'styled-components/native';
import RN, { RefreshControl, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';

import * as c from '../constants';
import * as firebase from '../utils/firebase';
import config from '../../config';
import * as stream from '../utils/stream'
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import WhatsYourMind from '../components/WhatsYourMind';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';
import SisterBanner from '../components/SisterBanner';
import ToDoCheckList from '../components/ToDoCheckList';


/**
 *
 *
 *
 *
 */
export default function Feed(props) {

  const { store, isLoading, onRefresh, onNext } = H.useStreamFeed('public', 'base');

  return (
    <S.FlatList
      ListHeaderComponent={renderHeader()}
      ListEmptyComponent={<Placeholders />}
      onEndReached={onNext}
      onEndReachedThreshold={0.8}
      onRefresh={onRefresh}
      refreshing={isLoading}
      data={store?.results}
      renderItem={renderItem}
      keyExtractor={e => e.id}
    />
  );

  /**
   *
   *
   *
   */
  function renderHeader() {

    return (
      <S.Header>
        <ToDoCheckList />
        <U.Space height={5} />
        <WhatsYourMind toFeed={'public:base'} />
        <U.Space height={5} />
      </S.Header>
    );
  }

  /**
   *
   *
   *
   */
  function renderItem(elm, idx) {

    // if (idx > 0 && idx % 2 === 0) {
    //   acc.push(<FeedCarousel key={idx} />);
    // }

    const subProps = { isShort: true, ...elm.item };
    return <Activity {...subProps} />;
  }
}


/**
 *
 *
 *
 */
const S = {};


S.FlatList = styled.FlatList.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 0
  }]
}))`
  flex: 1;
`;

S.Header = styled.View`

`;
