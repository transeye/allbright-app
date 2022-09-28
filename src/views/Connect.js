import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Dimensions, StyleSheet, RefreshControl } from 'react-native';
import * as Navi from '@react-navigation/native';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import { TinyButton } from '../components/Button';
import ConnectButton from '../components/ConnectButton';
import ImageInitials from '../components/ImageInitials';
import * as Cards from '../components/Cards';
import PromoBanner from '../components/PromoBanner';

export default function ConnectInner(props) {

  const [, setConnsIds ] = Recoil.useRecoilState(A.connIds);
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
      <PromoBanner page="connect" />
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

    if (isLoading) {return <S.ActivityIndicator />;}
    if (searchText) {return searchRes?.map(getSearchRes);}

    return (
      <SC.ScrollView>
        <SectionPending fromMe={false} />
        <SectionPending fromMe={true} />
        <SectionRecommended />
        <SectionAccept />
      </SC.ScrollView>
    );
  }


  async function onRefresh() {

    setIsRefresh(true);
    const data = await f.getConnections();
    setConnsIds({...data});
    setIsRefresh(false);
  }

  function onSearchChange() {

    if (!searchText || searchText.length < 3) {return;}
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

    if (elm.item) {
      const id = elm.item?.uid ?? elm.item?.id;
      return (<Cards.List key={id} {...elm.item} />);
    } else {
      const id = elm.uid ?? elm.id;
      return (<Cards.List key={id} {...elm} />);
    }

  }
}



export function SectionPending(props) {

  const fromMe = props.fromMe;

  const nav = Navi.useNavigation();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const { ids, total } = React.useMemo(getBestOnes, [connIds]);
  const [ users, setUsers ] = React.useState([]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  const onSeeAll = () => nav.push('Connect.List', {type: `PENDING_${fromMe ? 'FROM_ME' : 'TO_ME'}`});
  if (!total) {return null;}

  return (
    <React.Fragment>
      <SC.RowContainer>
        <T.H5>{ fromMe ? `Sent connections (${total})` : `Received connections (${total})`}</T.H5>
        <TinyButton onPress={onSeeAll}>
          See all
        </TinyButton>
      </SC.RowContainer>
      <SC.SideScroll>
        {getSideScrollContent()}
      </SC.SideScroll>
      <S.Line/>
    </React.Fragment>
  );


  function getBestOnes() {

    if (!connIds) {return {};}

    const currIds = u.filterToArray(connIds, (key, elm) =>  
       fromMe ? elm.state === 'PENDING' && elm.isMe : elm.state === 'PENDING' && !elm.isMe 
    );

    return { ids: currIds.slice(0, 5), total: currIds.length };
  }


  function getSideScrollContent() {
    if (users.length > 0) {return users.map(getPendingCard);}
    return Array(4).fill().map((e, i) => <Cards.Blur key={i} />);
  }


  async function getIdsData() {

    if (!ids) {return;} // still loading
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


export function SectionAccept(props) {

  const nav = Navi.useNavigation();
  const connIds = Recoil.useRecoilValue(A.connIds);
  const [ users, setUsers ] = React.useState([]);
  const { ids, total } = React.useMemo(getPagination, [connIds]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  const onSeeAll = () => nav.push('Connect.List', {type: 'ACCEPTED'});
  if (!total) {return null;}

  return (
    <React.Fragment>
      <SC.RowContainer>
        <T.H5>My connections ({total})</T.H5>
        <TinyButton onPress={onSeeAll}>
          See all
        </TinyButton>
      </SC.RowContainer>
      <SC.RowsWrapContainer>
        {users.map(getAcceptConn)}
      </SC.RowsWrapContainer>
      <S.Line/>
    </React.Fragment>
  );


  function getPagination() {

    if (!connIds) {return {};}
    const currIds = u.filterToArray(connIds, (key, elm) => elm?.state === 'ACCEPTED');
    return { ids: currIds?.slice(0, 20), total: currIds?.length };
  }


  async function getIdsData() {

    if (!ids) {return;} // still loading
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
        <T.H5 style={SS.center}>
          {elm.user?.displayName}
        </T.H5>
        <U.Space height={10} />
        <T.CM style={SS.center} opacity={0.7}>
          {elm.user?.jobIndustry}
        </T.CM>
        <U.Space height={15} />
        <SA.ConnectButton id={elm.user?.id} />
      </SA.Container>
    );
  }  
}

export function SectionRecommended(props) {

  const nav = Navi.useNavigation();
  const [ users, setUsers ] = React.useState([]);
  const [ recIds, setRecIds ] = React.useState([]);
  React.useEffect(() => { getIdsData(); }, []);
  const onSeeMore = () => nav.push('Connect.List', {type: 'RECOMMENDED', users: recIds});
  if (users.length === 0) {return <S.ActivityIndicator />;}

  return (
    <React.Fragment>
      <SC.RowContainer>
          <T.H5>Recommended connections ({users.length})</T.H5>
        <TinyButton onPress={onSeeMore}>
            See More
        </TinyButton>
      </SC.RowContainer>
      <SC.RowsWrapContainer>
        {users.map(getRecommendConn)}
      </SC.RowsWrapContainer>
      <S.Line/>
    </React.Fragment>
  );

  async function getIdsData() {

    if (!recIds) {return;} // still loading
    const opts = {
      method: 'POST',
      headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
    };
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users.get-recommended`, opts)).json();
      const data = response.map((elm) => ({ user: elm }));
      setRecIds(data);
      const allData = await Promise.all(data.slice(0, 4).map(getConnectionData));
      setUsers(allData);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  function getRecommendConn(elm) {

    return (
      <SA.Container key={elm.user?.id}>
        <ImageInitials
          onPress={() => nav.navigate('Profile', elm.user)}
          size={'pxl'}
          {...elm.user}
        />
        <U.Space height={10} />
        <T.H5 style={SS.center}>
          {elm.user?.displayName}
        </T.H5>
        <U.Space height={10} />
        <T.CM style={SS.center} opacity={0.7}>
          {elm.user?.jobIndustry}
        </T.CM>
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
  padding-top: 10px;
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

S.Line = styled.View`
  height: 1px;
  margin: 0 0 15px 0;
  background: ${p => p.theme.bg.overlay};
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
