
import React from 'react';
import RN, { AppState } from 'react-native';
import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import calendar from 'dayjs/plugin/calendar';
import { Searcher } from 'fast-fuzzy';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as c from '../constants';
import * as s from '../utils/stream';
import * as f from '../utils/firebase';
import * as A from '../atoms';



dayjs.extend(calendar);



const TIME_ONLINE = {
  sameDay: '[last seen today at] HH:mm',
  lastDay: '[last seen yesterday at] HH:mm',
  lastWeek: 'dddd [at] HH:mm',
  sameElse: '[last seen] DD MMM YYYY',
};



export function useAppState() {

  const appStateRef = React.useRef(AppState.currentState);
  const [ appState, setAppState ] = React.useState(appStateRef.current);
  React.useEffect(onAttach, []);
  return appState;


  function onAttach() {

    AppState.addEventListener('change', onChange);
    return () => AppState.removeEventListener('change', onChange);


    function onChange(nextState) {

      const isHidden = appStateRef.current.match(/inactive|background/);
      const isNextActive = nextState === 'active';
      appStateRef.current = nextState;
      setAppState(appStateRef.current);
    }
  }
}



export function useGetInfoUsers(ids) {

  const connIds = Recoil.useRecoilValue(A.connIds);
  const [ currWindow, setCurrWindow ] = React.useState(0);
  const [ users, setUsers ] = React.useState();
  const [ subUsers, setSubUsers ] = React.useState();
  const searcher = React.useMemo(getSearcher, [users]);
  React.useEffect(() => { getUsers(); }, [...ids, currWindow]);
  const onNext = () => setCurrWindow(currWin => currWin + 50);
  return [ (subUsers || users), onSearch, onNext ];


  async function getUsers() {
    const currSize = [ currWindow, currWindow + 50 ];
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(ids.slice(...currSize)),
      })).json();
      const data = response.map(elm => ({ ...connIds[elm?.id], user: elm }));
      setUsers(prev => (prev ?? []).concat(data));
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getSearcher() {

    if (!users) {return;}
    const maybeName = elm => elm.user.name ?? elm.user.displayName ?? elm.user.email ?? '';
    return new Searcher(users, {keySelector: maybeName, threshold: 0.5});
  }


  function onSearch(name) {

    if (!name || typeof name !== 'string') {return setSubUsers(undefined);}
    const data = searcher.search(name, {returnMatchData: true});
    setTimeout(() => setSubUsers(data.map(elm => elm.item)), 10);
  }
}


/**
 *
    {
      id: 'messaging:!members-7bQOBqufN0ZZK4aVeVrGXk4QWhpg6sy7kNi5rX90PGA',
      members: Array<@User>,
      messages: Array<@Message>,
    }

    @User {}

    @Message {}
 *
 */
export function useWatchChannel(opts) {

  const userState = Recoil.useRecoilValue(A.userState);
  const [ isTyping, setIsTyping ] = React.useState(false);
  const [ onlineStatus, setOnlineStatus ] = React.useState();
  const [ messages, setMessages ] = React.useState(opts?.messages?.map(toChatPaneFormat) ?? []);
  const [ channel, setChannel ] = React.useState();

  React.useEffect(() => { onInitChannel(); }, []);
  React.useEffect(onAttach, [channel]);


  return {
    isTyping,
    onlineStatus,
    channel,
    messages,
    onRefresh: onInitChannel,
  };


  async function onInitChannel() {
    try {
      const client = StreamChat.getInstance(config.STREAM_PUBLIC);
      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) {await client.connectUser({id: userState.id}, token);}
      const currIds = R.uniq(R.pluck('id', [...opts.members, userState]));
      const currChannel = client.channel('messaging', {members: currIds});
      const state = await currChannel.watch({presence: true});
      await currChannel.markRead();
      RN.unstable_batchedUpdates(() => { onParseState(state); setChannel(currChannel); });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function onAttach() {

    if (!channel) {return;} // wait to load
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    client.on('user.presence.changed', onPresence);
    channel.on('typing.start', onTypingStart);
    channel.on('typing.stop', onTypingStop);
    channel.on('message.new', onNewMessage);
    channel.on('member.removed', onUpdateChannel);
    channel.on('channel.updated', onUpdateChannel);

    return () => {
      client.off('user.presence.changed', onPresence);
      channel.off('typing.start', onTypingStart);
      channel.off('typing.stop', onTypingStop);
      channel.off('message.new', onNewMessage);
      channel.off('member.removed', onUpdateChannel);
      channel.off('channel.updated', onUpdateChannel);
    };


    function onNewMessage(evt) { setMessages(prev => prev.concat(toChatPaneFormat(evt.message))); }
    function onTypingStart(evt) { evt.user.id !== userState.id && setIsTyping(true); }
    function onTypingStop(evt) { setIsTyping(false); }
    function onPresence(evt) { onParseState({members: [evt]}); }
  }


  function onParseState(currState) {

    const [ { user } ] = currState.members.filter(e => e.user.id !== userState.id);
    if (user.online) {return setOnlineStatus('online');}
    if (user.last_active) {return setOnlineStatus(dayjs(user.last_active).calendar(null, TIME_ONLINE));}
    if (user.updated_at) {return setOnlineStatus(dayjs(user.updated_at).calendar(null, TIME_ONLINE));}
    setOnlineStatus(dayjs(user.created_at).calendar(null, TIME_ONLINE));
  }

  async function onUpdateChannel(evt) {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (!client._user) {await client.connectUser({id: userState.id}, token);}
    const currIds = R.uniq(R.pluck('id', [...opts.members, userState]));
    const currChannel = client.channel('messaging', {members: currIds});
    return setChannel(currChannel);
  }


  function toChatPaneFormat(raw) {

    return {
      id: raw.id,
      text: raw.text,
      createdAt: dayjs(raw._created_at ?? raw.created_at).unix(),
      user: { id: raw.user.id, name: raw.user.name },
      isMe: raw.user.id === userState.id,
    };
  }
}



export function useStreamFeed(name, id, topOpts = {}) {

  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ data, setData ] = React.useState();
  const [ client, setClient ] = React.useState();
  React.useEffect(() => { onGetInitData(); }, []);
  React.useEffect(onAttach, [client]);
  return { isLoading, store: data, onRefresh: onGetInitData, onNext, markAllAsRead };


  function onAttach() {

    if (!client) {return;}
    const currBase = client.feed(name, id);
    currBase.subscribe(onGetInitData).then(onSuccess, onError);
    return () => currBase.unsubscribe();


    function onSuccess() {}
    function onError() {}
  }


  async function onGetInitData() {

    setIsLoading(true);
    const currSubKey = `${name}:${id}`.toUpperCase();
    const currKey = `${c.CACHE_FEED}:${currSubKey}`;
    const maybeCache = await AsyncStorage.getItem(currKey);
    if (maybeCache) { setData(JSON.parse(maybeCache)); setIsLoading(false); }

    const currClient = await s.connect();
    const baseOpts = {limit: 20, reactions: { recent: true, counts: true }};
    const currOpts = R.mergeDeepRight(baseOpts, topOpts);
    const currRes = await currClient?.feed(name, id).get(currOpts);
    try {
      await AsyncStorage.setItem(currKey, JSON.stringify(currRes));

      RN.unstable_batchedUpdates(() => {
        setData(currRes);
        setClient(currClient);
        setIsLoading(false);
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onNext() {

    const currClient = await s.connect();
    const baseOpts = { offset: data.results.length, limit: 20, reactions: { recent: true, counts: true }};
    const currOpts = R.mergeDeepRight(baseOpts, topOpts);
    try {
      const currRes = await currClient?.feed(name, id).get(currOpts);
      currRes.results = [...data.results, ...currRes.results];
      setData(currRes);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  async function markAllAsRead() {
    const client = await s.connect();
    await client?.feed(name, id).get({ mark_read: true });
    const response = await client?.feed(name, id).get();
    setData(response);
  }
}



export function useFireDoc(col, id) {

  const [ data, setData ] = React.useState();
  React.useEffect(onAttach, []);
  return data;


  function onAttach() {

    const ref = f.firestore().collection(col).doc(id);
    const observer = ref.onSnapshot(d => setData(d.data()));
    return () => observer();
  }
}



export function usePinActivities() {

  const [ activities, setActivities ] = React.useState();
  React.useEffect(() => { onFetch(); }, []);
  return activities;


  async function onFetch() {
    try {
      const client = await s.connect();
      const pins = await f.get('settings', 'pinned-activities');
      if (!pins?.data || R.isEmpty(pins?.data)) {return setActivities([]);}
      const { results } = await client.getActivities({ids: pins?.data});
      const currRes = results.map(e => ({...e, createdAt: dayjs(e.time).unix()}));

      const opts = pins?.data.map(id => ({activity_id: id, limit: 50}));
      const arrRes = await Promise.all(opts.map(opt => client.reactions.filter(opt)));
      const arrReactions = arrRes.map(getReactionSummary);
      setActivities(currRes.map((e, i) => R.merge(e, arrReactions[i])));
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getReactionSummary(reactions) {

    const latest_reactions = reactions?.results?.reduce(byTypeGroup, {});
    const reaction_counts = reactions?.results?.reduce(byTypeCount, {});
    return { reaction_counts, latest_reactions };
  }


  function byTypeGroup(acc, elm) {

    if (acc[elm.kind]) {
      acc[elm.kind].push(elm);
      return acc;
    }

    acc[elm.kind] = [elm];
    return acc;
  }


  function byTypeCount(acc, elm) {

    if (acc[elm.kind]) {
      acc[elm.kind] += 1;
      return acc;
    }

    acc[elm.kind] = 1;
    return acc;
  }
}


export function useToggleEdit(collection, docId, docName) {

  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [isAppended, setIsAppended] = React.useState(userState[collection]?.includes(docId));

  return [isAppended, onToggle];


  async function onToggle() {

    const arrayFn = isAppended ? 'removeAllFromArray' : 'appendMissingElements';

    const updateToCollection = {
      update: { name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/${collection}/${docId}` },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: 'users',
        [arrayFn]: {
          values: [{stringValue: userState.id }],
        },
      }],
    };

    const updateToUser = {
      update: { name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/users/${userState.id}` },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: collection,
        [arrayFn]: {
          values: [{stringValue: docId }],
        },
      }],
    };

    try {
      await f.commit([updateToCollection, updateToUser]);
    } catch (err) {
      Sentry.captureException(err);
    }
    const nextUserState = await f.get('users', userState.id);

    let action = isAppended ? 'Remove saved ' : 'Saved ';
    await analytics().logEvent('Edit', {
      action: action + collection,
      value: docName,
    });

    setUserState(nextUserState);
    setIsAppended(!isAppended);
  }
}
