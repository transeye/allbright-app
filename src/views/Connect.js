import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Dimensions, StyleSheet, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import { TinyButton } from '../components/Button';
import ConnectButton from '../components/ConnectButton';
import ImageInitials from '../components/ImageInitials';
import SisterBanner from '../components/SisterBanner';
import * as Cards from '../components/Cards';



export default function Connect(props) {

  const [ connIds, setConnsIds ] = Recoil.useRecoilState(A.connIds);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ searchText, onChangeText ] = React.useState();
  const [ searchRes, setSearchRes ] = React.useState();
  React.useEffect(onSearchChange, [searchText]);

  return (
    <S.Scroll refreshControl={
      <RefreshControl
        refreshing={isRefresh}
        onRefresh={onRefresh}
      />
    }>
      <S.SearchContainer>
        <S.SearchInput onChangeText={onChangeText} value={searchText} />
        {!!searchText && (
          <S.SearchClose onPress={() => onChangeText()}>
            <I.Cross />
          </S.SearchClose>
        )}
      </S.SearchContainer>
      {getInnerContent()}
    </S.Scroll>
  );


  function getInnerContent() {

    if (isLoading) return <S.ActivityIndicator />;
    if (searchText) return searchRes?.map(getSearchRes);

    return (
      <SC.ScrollView>
        <SectionPending />
        <SisterBanner />
        <SectionRecommend />
        <SectionAccept />
      </SC.ScrollView>
    );
  }


  async function onRefresh() {

    setIsRefresh(true);
    const data = await f.getConnections();
    // console.log(`onRefresh:data`, JSON.stringify(data, null, 2));
    setConnsIds({...data});
    setIsRefresh(false);
  }

  /**
   *
   *  {
   *    item: {
   *      name: 'Berta Maso',
   *      id: 30753,
   *      profileImageUrl: null,
   *      jobTitle: null,
   *      jobLevel: null,
   *      jobIndustry: 'Business Consulting and Management',
   *      jobCompany: null,
   *      createdAt: '2020-06-19T15:49:20.774Z',
   *      lastActiveAt: '2020-11-01T00:00:00.000Z',
   *      country: 'UK'
   *    },
   *    original: 'Berta Maso',
   *    key: 'berta maso',
   *    score: 0.66,
   *    match: { index: 0, length: 4 }
   *  }
   *
   */
  function onSearchChange() {

    if (!searchText || searchText.length < 3) return;
    setIsLoading(true);
    const id = setTimeout(async () => {
      const data = await (await fetch(`${config.BASE_PATH}/api/search/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchText, maxResults: 30 }),
      })).json();

      RN.unstable_batchedUpdates(() => {
        setSearchRes(data);
        setIsLoading(false);
      });
    }, 100);

    return () => { clearTimeout(id); setIsLoading(false); };
  }


  function getSearchRes(elm) {

    const id = elm.item.uid ?? elm.item.id;
    return (<Cards.List key={id} {...elm.item} />);
  }
}



export function SectionPending(props) {

  const nav = Navi.useNavigation();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const { ids, total } = React.useMemo(getBestOnes, [connIds]);
  const [ users, setUsers ] = React.useState([]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  const onSeeAll = () => nav.push('Connect.List', {type: 'PENDING'});
  if (!total) return null;

  return (
    <React.Fragment>
      <SC.RowContainer>
        <T.H4>Pending Connections ({total})</T.H4>
        <TinyButton onPress={onSeeAll}>
          SEE ALL
        </TinyButton>
      </SC.RowContainer>
      <SC.SideScroll>
        {getSideScrollContent()}
      </SC.SideScroll>
    </React.Fragment>
  );


  function getBestOnes() {

    if (!connIds) return {};
    const currIds = u.filterToArray(connIds, (key, elm) => elm.state === 'PENDING');
    const currIdsSort = currIds.sort(elm => elm.isMe === false ? -1 : 1);
    return { ids: currIdsSort.slice(0, 5), total: currIds.length };
  }


  function getSideScrollContent() {
    if (users.length > 0) return users.map(getPendingCard);
    return Array(4).fill().map((e, i) => <Cards.Blur key={i} />);
  }


  async function getIdsData() {

    if (!ids) return; // still loading
    const currIds = R.pluck('key', ids);
    const usersIds = users.map(elm => elm.user.id);
    const hasAlreadySubset = R.all(id => usersIds.includes(id), currIds);
    // if (hasAlreadySubset) return setUsers(users.filter(elm => currIds.includes(elm.user.id)));
    const opts = {
      method: 'POST',
      headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(currIds),
    };
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users`, opts)).json();
      const data = response.map((elm, idx) => ({ ...ids[idx], user: elm }));
      const allData = await Promise.all(data.map(getConnectionData));
      setUsers(allData);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getPendingCard(elm, idx) {

    const subProps = { key: idx, ...elm, ...elm.user };
    return (<Cards.Sister {...subProps} />);
  }
}



export function SectionRecommend(props) {

  const nav = Navi.useNavigation();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const userState = Recoil.useRecoilValue(A.userState);
  const [ sisters, setSisters ] = React.useState();
  React.useEffect(() => { getRandom(); }, [userState.isPaid]);

  return (
    <React.Fragment>
      <SC.RowContainer>
        <T.H4>Recommended Connections</T.H4>
        <TinyButton onPress={onGoRecom}>
          {userState.isPaid ? 'SEE ALL' : 'GET ACCESS'}
        </TinyButton>
      </SC.RowContainer>
      <SC.SideScroll>
        {getSideScrollContent()}
      </SC.SideScroll>
    </React.Fragment>
  );


  function getSideScrollContent() {

    if (userState.isPaid)
      return sisters?.filter(byNoConn).slice(0, 10).map(elm => (
        <Cards.Sister key={elm.id} {...elm} />
      ));
     else
      return Array(4).fill().map((_, idx) => (
        <Cards.Blur key={idx} idx={idx} />
      ));

  }


  function byNoConn(elm) {
    return !connIds[elm.id];
  }


  function onGoRecom() {

    if (userState.isPaid) return nav.navigate('SisterMatching');
    nav.navigate('Subscribe');
  }


  async function getRandom() {

    if (!userState.isPaid) return null;
    try {
      const maybeSisters = await AsyncStorage.getItem(c.CACHE_SISTER);
      if (maybeSisters) return setSisters(JSON.parse(maybeSisters).filter(byAlreadyInConns));
      const data = await (await fetch(`${config.BASE_PATH}/api/top-users`)).json();
      setSisters(data.filter(byAlreadyInConns));
      await AsyncStorage.setItem(c.CACHE_SISTER, JSON.stringify(data));
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function byAlreadyInConns(elm) { return !connIds[elm.id]; }
}



export function SectionAccept(props) {

  const nav = Navi.useNavigation();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const [ users, setUsers ] = React.useState([]);
  const { ids, total } = React.useMemo(getPagination, [connIds]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  const onSeeAll = () => nav.push('Connect.List', {type: 'ACCEPTED'});
  if (!total) return null;

  return (
    <React.Fragment>
      <SC.RowContainer>
        <T.H4>My Connections ({total})</T.H4>
        <TinyButton onPress={onSeeAll}>
          SEE ALL
        </TinyButton>
      </SC.RowContainer>
      <SC.RowsWrapContainer>
        {users.map(getAcceptConn)}
      </SC.RowsWrapContainer>
    </React.Fragment>
  );


  function getPagination() {

    if (!connIds) return {};
    const currIds = u.filterToArray(connIds, (key, elm) => elm?.state === 'ACCEPTED');
    return { ids: currIds?.slice(0, 20), total: currIds?.length };
  }


  async function getIdsData() {

    if (!ids) return; // still loading
    const currIds = R.pluck('key', ids);
    const opts = {
      method: 'POST',
      headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(currIds),
    };
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users`, opts)).json();
      const data = response.map(elm => ({ ...ids[elm?.id], user: elm }));
      const allData = await Promise.all(data.map(getConnectionData));
      setUsers(allData);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  function getAcceptConn(elm) {

    return (
      <SA.Container key={elm.user?.id}>
        <ImageInitials
          onPress={() => nav.navigate('Profile', elm.user)}
          size={'pxl'}
          {...elm.user}
        />
        <U.Space height={10} />
        <T.H4 style={SS.center}>
          {elm.user?.displayName}
        </T.H4>
        <U.Space height={10} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.user?.jobIndustry}
        </T.C>
        <U.Space height={15} />
        <SA.ConnectButton id={elm.user?.id} />
      </SA.Container>
    );
  }

}

async function getConnectionData(elm){

  const {jobCompany, jobIndustry, jobLevel, jobTitle} = await f.get('users', elm.user.id);
  return ({user: {...elm.user, jobCompany, jobIndustry, jobLevel, jobTitle}});
}


const SS = StyleSheet.create({
  center: { textAlign: 'center' },
  img: { width: Dimensions.get('window').width, height: 185 },
  sml: { width: 135, height: 135, borderRadius: 80 },
});



const S = {};

S.Scroll = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;

S.SearchContainer = styled.View`
  position: relative;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search members...',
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

S.SearchResContainer = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding-top: 15px;
  padding-horizontal: 15px;
`;

S.InfoContainer = styled.TouchableOpacity`
  margin-left: 10px;
`;

S.ActionContainer = styled.View`
  margin-left: auto;
`;


const SC = {};

SC.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
  }],
}))`
  flex: 1;
  padding: 10px 0px;
`;

SC.RowContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0px 15px;
`;

SC.SideScroll = styled.ScrollView.attrs(p => ({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: [{
    paddingLeft: 15,
    paddingRight: 5,
  }],
}))`
  margin-bottom: 20px;
`;

SC.RowsWrapContainer = styled.View`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;



const SA = {};

SA.Container = styled.View`
  width: ${Dimensions.get('window').width / 2}px;
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

SA.ConnectButton = styled(ConnectButton)`
  width: 120px;
`;
