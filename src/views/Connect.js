import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Dimensions, StyleSheet, Image, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Imgs from '../assets/example/_index.js';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
const TEST_ID = '6ff52d122fddcdbdb214d3a0602581b2';


/**
 *
 *
 *
 */
const FAKE_IMGS = [ Imgs.AA, Imgs.AJ, Imgs.CE, Imgs.AC ];


/**
 *
 *
 *
 */
export default function Connect(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ isRefresh, setIsRefresh ] = React.useState(false);
  const [ searchText, onChangeText ] = React.useState();
  const [ searchRes, setSearchRes ] = React.useState();
  const [ accept, setAccept ] = React.useState();
  const [ pendin, setPendin ] = React.useState();
  const [ reject, setReject ] = React.useState();
  const [ connsId, setConnsIds ] = React.useState();
  React.useEffect(() => { onInit(); }, []);
  React.useEffect(onSearchChange, [searchText]);

  return (
    <S.Scroll refreshControl={<RefreshControl refreshing={isRefresh} onRefresh={onRefresh} />}>
      <S.SearchContainer>
        <S.SearchInput
          onChangeText={onChangeText}
          value={searchText}
        />
      </S.SearchContainer>
      {getInnerContent()}
    </S.Scroll>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    if (isLoading) return <S.ActivityIndicator />;
    if (searchText) return searchRes?.map(getSearchRes);
    return <ConnsSummary />;
  }

  /**
   *
   *
   *
   */
  async function onRefresh() {
    setIsRefresh(true);
    await onInit(true);
    setIsRefresh(false);
  }

  /**
   *  It's simpler than it looks.
   *
   *
   */
  async function onInit(skipCache) {

    const maybeCurrAccept = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_ACCEPTED);
    const maybeCurrPendin = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_PENDING);
    const maybeCurrReject = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_REJECTED);
    const maybeCurrIdsWithStatus = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_IDS);

    if (!skipCache && (maybeCurrAccept || maybeCurrPendin || maybeCurrReject)) {
      return RN.unstable_batchedUpdates(() => {
        setAccept(JSON.parse(maybeCurrAccept ?? '[]'));
        setPendin(JSON.parse(maybeCurrPendin ?? '[]'));
        setReject(JSON.parse(maybeCurrReject ?? '[]'));
        setConnsIds(maybeCurrIdsWithStatus);
        setIsLoading(false);
      });
    }

    const queries = [
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'requesterId' }, value: { stringValue: userState.id } } } },
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'receiverId'  }, value: { stringValue: userState.id } } } },
    ];

    const data = (await Promise.all(queries.map(query => firebase.query('connections', query)))).flat();
    const ids = data.map(toOtherInfo);
    const PATH_URL = `${config.BASE_ANALYTICS}/query/users`;
    const opts = { method: 'POST', body: JSON.stringify(ids) };
    const usersRaw = await (await fetch(PATH_URL, opts)).json();
    const usersMap = new Map(usersRaw.map(elm => ([elm.id, elm])));
    const connsByState = data.reduce(byStateToUserInfo, {});

    const currAccept = connsByState['ACCEPTED']?.map(toScoreProfile)?.sort(byRank) ?? [];
    const currPendin = connsByState['PENDING']?.map(toScoreProfile)?.sort(byRank)  ?? [];
    const currReject = connsByState['REJECTED']?.map(toScoreProfile)?.sort(byRank) ?? [];
    const currIdsWithStatus = getIdsWithStatus();

    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_ACCEPTED, JSON.stringify(currAccept));
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_PENDING,  JSON.stringify(currPendin));
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_REJECTED, JSON.stringify(currReject));
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(currIdsWithStatus));

    return RN.unstable_batchedUpdates(() => {
      setAccept(currAccept);
      setPendin(currPendin);
      setReject(currReject);
      setConnsIds(currIdsWithStatus);
      setIsLoading(false);
    });

    /**
     *
     *
     *
     */
    function byRank(a, b) { return b.score - a.score; }

    /**
     *
     *
     *
     */
    function toOtherInfo(elm) {

      if (elm.requesterId === userState.id) return elm.receiverId;
      return elm.requesterId;
    }

    /**
     *
     *
     *
     */
    function byStateToUserInfo(acc, elm) {

      const amRequester = elm.requesterId === userState.id;
      const otherId = amRequester ? elm.receiverId : elm.requesterId;
      const userInfo = usersMap.get(otherId);

      if(!acc[elm.state]) acc[elm.state] = [];
      const info = {id: elm.id, isMe: amRequester, user: userInfo, message: elm.message};
      acc[elm.state].push(info);
      return acc;
    }

    /**
     *
     *
     *
     */
    function getIdsWithStatus() {

      const byUser = state => (a, e) => { a[e.user.id] = { state, isMe: e.isMe }; return a; };
      const currAcceptUsers = currAccept.reduce(byUser('ACCEPTED'), {});
      const currPendinUsers = currPendin.reduce(byUser('PENDING'), {});
      const currRejectUsers = currReject.reduce(byUser('REJECTED'), {});
      return Object.assign(currAcceptUsers, currPendinUsers, currRejectUsers);
    }
  }

  /**
   *
   *
   *
   */
  function toScoreProfile(elm) {

    let score = 0;
    if (elm.isMe) score -= 5;
    if (elm.message) score += 5;
    if (elm.user.imageSrc) score += 5;
    if (elm.user.jobCompany) score += 1;
    if (elm.user.jobIndustry) score += 1;
    if (elm.user.jobLevel) score += 1;
    if (elm.user.jobTitle) score += 1;
    return { ...elm, score };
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
      const url = `${config.BASE_ANALYTICS}/user?search=${searchText}`;
      const data = await (await fetch(url)).json();
      RN.unstable_batchedUpdates(() => {
        setSearchRes(data.slice(0, 20));
        setIsLoading(false);
      });
    }, 100);

    return () => { clearTimeout(id); setIsLoading(false); };
  }

  /**
   *
   *
   *
   */
  function getSearchRes(elm) {

    const { jobTitle, jobCompany } = elm.item;
    const desc = [jobTitle, jobCompany].filter(e => e).join(' - ');
    const name = elm.item.displayName ?? elm.item.name;
    const id = elm.item.uid ?? elm.item.id;
    const onPressMes = () => nav.navigate('ChatPane', {users: [elm.item]});
    const onPressInfo = () => nav.navigate('Profile', elm.item);

    return (
      <S.SearchResContainer key={id}>
        <ImageInitials size={'big'} {...elm.item} />
        <S.InfoContainer onPress={onPressInfo}>
          <T.H4>{name}</T.H4>
          {!!desc && <T.CS>{u.trimStr(desc, 40)}</T.CS>}
        </S.InfoContainer>
        <S.ActionContainer>
          {getInnerAction()}
        </S.ActionContainer>
      </S.SearchResContainer>
    );

    /**
     *
     *
     *
     */
    function getInnerAction() {

      const { state, isMe } = connsId[id] ?? {};

      if (state === 'ACCEPTED') {
        return (
          <TinyButton onPress={onPressMes}>
            MESSAGE
          </TinyButton>
        );
      }

      if (state === 'PENDING' && isMe) {
        return (
          <TinyButton onPress={onPressMes}>
            REQUESTED
          </TinyButton>
        );
      };

      if (state === 'PENDING' && !isMe) {
        return (
          <TinyButton style={{backgroundColor: 'rgb(6, 189, 182)'}} onPress={onPressMes}>
            ACCEPT
          </TinyButton>
        );
      }

      if (state === 'REJECTED') return null;

      return (
        <TinyButton>
          <I.Profile />
        </TinyButton>
      );
    }
  }

  /**
   *
   *
   *
   */
  function ConnsSummary(props) {

    const onGoPending = () => nav.push('Connect.Pending');
    const hasPendin = pendin.length > 0;
    const hasAccept = accept.length > 0;

    return (
      <SC.ScrollView>
        {hasPendin && (
          <React.Fragment>
            <SC.RowContainer>
              <T.H4>Pending Connections ({pendin.length})</T.H4>
              <TinyButton onPress={onGoPending}>
                SEE ALL
              </TinyButton>
            </SC.RowContainer>
            <SC.SideScroll>
              {pendin.slice(0, 5).map(getPendingConn)}
            </SC.SideScroll>
          </React.Fragment>
        )}
        <SisterHood />
        <SC.RowContainer>
          <T.H4>Recommended Connections</T.H4>
          <TinyButton onPress={onGoRecom}>
            GET ACCESS
          </TinyButton>
        </SC.RowContainer>
        <SC.SideScroll>
          {Array(4).fill().map(getRecomConn)}
        </SC.SideScroll>
        {hasAccept && (
          <React.Fragment>
            <SC.RowContainer>
              <T.H4>My Connections ({accept.length})</T.H4>
            </SC.RowContainer>
            <SC.RowsWrapContainer>
              {accept.map(getAcceptConn)}
            </SC.RowsWrapContainer>
          </React.Fragment>
        )}
      </SC.ScrollView>
    );
  }

  /**
   *
   *
   *
   */
  function getPendingConn(elm) {

    return (
      <SP.Container key={elm.user.id}>
        <SP.Close onPress={() => {}}>
          <I.Cross width={30} height={30} />
        </SP.Close>
        <ImageInitials
          onPress={() => nav.navigate('Profile', elm.user)}
          size={'pxl'}
          {...elm.user}
        />
        <U.Space height={10} />
        <T.H4 style={SS.center}>
          {elm.user.displayName}
        </T.H4>
        <U.Space height={5} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.user?.jobTitle}
        </T.C>
        <U.Space height={5} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.user?.jobCompany?.toUpperCase()}
        </T.C>
        <U.Space height={20} />
        {elm.isMe ? (
          <SP.FadeButton>
            REQUESTED
          </SP.FadeButton>
        ) : (
          <SP.Button onPress={onAccept}>
            ACCEPT
          </SP.Button>
        )}
      </SP.Container>
    );

    /**
     *
     *
     *
     */
    async function onAccept() {
      console.log(`onAccept:elm`, JSON.stringify(elm, null, 2));
      await firebase.patch('connections', elm.id, {state: 'ACCEPTED'});
      await onInit(true);
    }
  }

  /**
   *
   *
   *
   */
  function onGoRecom() {

    nav.push('Subscribe');
  }

  /**
   *
   *
   *
   */
  function getRecomConn(elm, idx) {

    return (
      <SP.Container key={idx}>
        <Image
          style={SS.sml}
          resizeMode='cover'
          source={FAKE_IMGS[idx]}
          blurRadius={30}
        />
        <U.Space height={15} />
        <SH.Line height={15} width={'80%'} />
        <SH.Line width={'75%'} />
        <SH.Line width={'65%'} />
        <SH.BlurView />
      </SP.Container>
    );
  }

  /**
   *
   *
   *
   */
  function getAcceptConn(elm) {

    return (
      <SA.Container key={elm.user.id}>
        <ImageInitials
          onPress={() => nav.navigate('Profile', elm.user)}
          size={'pxl'}
          {...elm.user}
        />
        <U.Space height={10} />
        <T.H4 style={SS.center}>
          {elm.user.displayName}
        </T.H4>
        <U.Space height={10} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.user?.jobIndustry}
        </T.C>
        <U.Space height={15} />
        <TinyButton onPress={() => nav.push('ChatPane', {users: [elm.user]})}>
          MESSAGE
        </TinyButton>
      </SA.Container>
    );
  }
}


/**
 *
 *
 *
 */
export function SisterHood() {

  const nav = Navi.useNavigation();

  return (
    <SH.Container>
      <FastImage style={SS.img} source={Imgs.EH} />
      <SH.PaddingContainer>
        <T.CL>
          Your new business partner, mentor
          or industry ally could be here.
        </T.CL>
        <SH.Button onPress={() => nav.navigate('Subscribe')}>
          UPGRADE TO UNLOCK
          <U.Space width={5} />
          <I.Lock />
        </SH.Button>
        <U.Space height={20} />
        <SH.Line height={2} />
        <U.Space height={10} />
      </SH.PaddingContainer>
    </SH.Container>
  );
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  center: { textAlign: 'center' },
  img: { width: Dimensions.get('window').width, height: 185 },
  sml: { width: 135, height: 135, borderRadius: 80 },
});


/**
 *
 *
 *
 */
const S = {};

S.Scroll = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;

S.SearchContainer = styled.View`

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

/**
 *
 *
 *
 */
const SC = {};

SC.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
  }]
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
  }]
}))`
  margin-bottom: 20px;
`;

SC.RowsWrapContainer = styled.View`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

/**
 *
 *
 *
 */
const SP = {};

SP.Container = styled.View`
  width: 200px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  margin-right: 10px;
  padding: 20px 0px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.due};
  border-width: 0.5px;
`;

SP.Close = styled.TouchableOpacity`
  position: absolute;
  right: 2px;
  top: 2px;
`;

SP.Button = styled(Button)`
  margin-top: auto;
  width: 100px;
  height: 35px;
`;

SP.FadeButton = styled(Button)`
  margin-top: auto;
  width: 110px;
  height: 35px;
  background: rgb(137, 137, 137);
`;


/**
 *
 *
 *
 */
const SA = {};

SA.Container = styled.View`
  width: ${Dimensions.get('window').width / 2}px;
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;


/**
 *
 *
 *
 */
const SH = {};

SH.Container = styled.View`

`;

SH.PaddingContainer = styled.View`
  padding: 10px 15px;
`;

SH.Button = styled(Button)`
  width: 220px;
  margin-right: auto;
  margin-top: 10px;
`;

SH.Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
  margin-bottom: 15px;
`;

SH.BlurView = styled(BlurView).attrs(p => ({
  tint: p.theme.isDark ? 'dark' : 'light',
  intensity: 35,
}))`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`;
