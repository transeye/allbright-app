/**
 *
 *
 *
 */
import React from 'react';
import RN, { AppState } from 'react-native';
import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import calendar from 'dayjs/plugin/calendar';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as u from './index';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 */
dayjs.extend(calendar);


/**
 *
 *
 *
 */
const TIME_ONLINE = {
  sameDay: '[last seen today at] HH:mm',
  lastDay: '[last seen yesterday at] HH:mm',
  lastWeek: 'dddd [at] HH:mm',
  sameElse: '[last seen] DD MMM YYYY',
};


/**
 *
 *
 *
 */
export function useAppState() {

  const appStateRef = React.useRef(AppState.currentState);
  const [ appState, setAppState ] = React.useState(appStateRef.current);
  React.useEffect(onAttach, []);
  return appState;

  /**
   *
   *
   *
   */
  function onAttach() {

    AppState.addEventListener('change', onChange);
    return () => AppState.removeEventListener('change', onChange);

    /**
     *
     *
     */
    function onChange(nextState) {

      const isHidden = appStateRef.current.match(/inactive|background/);
      const isNextActive = nextState === 'active';
      appStateRef.current = nextState;
      setAppState(appStateRef.current);
    }
  }
}


/**
 *
 *
 *
 */
export function useGetInfoUsers(ids) {

  const { contents: connIds } = Recoil.useRecoilValueLoadable(Atoms.connIds);
  const [ users, setUsers ] = React.useState();
  React.useEffect(() => { getUsers(); }, ids);
  return users;

  /**
   *
   *
   *
   */
  async function getUsers() {

    if (connIds.then) return; // still loading
    const PATH_URL = `${config.BASE_ANALYTICS}/query/users`;
    const opts = { method: 'POST', body: JSON.stringify(ids) };
    const response = await (await fetch(PATH_URL, opts)).json();
    const data = response.map(elm => ({ ...connIds[elm?.id], user: elm }));
    setUsers(data);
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

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isTyping, setIsTyping ] = React.useState(false);
  const [ onlineStatus, setOnlineStatus ] = React.useState();
  const [ messages, setMessages ] = React.useState(opts?.messages?.map(toChatPaneFormat) ?? []);
  const [ channel, setChannel ] = React.useState();
  React.useEffect(onAttach, []);

  /**
   *
   *
   *
   */
  return {
    isTyping,
    onlineStatus,
    channel,
    messages
  };

  /**
   *
   *
   *
   */
  function onAttach() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const currIds = R.uniq(R.pluck('id', [...opts.members, userState]));
    const currChannel = client.channel('messaging', {members: currIds});
    setChannel(currChannel);

    // const queries = currIds.map(elm => ({members: { '$in': [ elm ]}}));
    // client.queryChannels({'$and': queries}).then(maybe => console.log(maybe));

    (async function getChannelConnection() {
      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) await client.connectUser({id: userState.id}, token);
      currChannel.watch({presence: true}).then(onParseState);
      await currChannel.markRead();
    })();

    client.on('user.presence.changed', onPresence);
    currChannel.on('typing.start', onTypingStart);
    currChannel.on('typing.stop', onTypingStop);
    currChannel.on('message.new', onNewMessage);

    return () => {
      client.off('user.presence.changed', onPresence);
      currChannel.off('typing.start', onTypingStart);
      currChannel.off('typing.stop', onTypingStop);
      currChannel.off('message.new', onNewMessage);
    };

    /**
     *
     *
     *
     */
    function onNewMessage(evt) { setMessages(prev => prev.concat(toChatPaneFormat(evt.message))); }
    function onTypingStart(evt) { evt.user.id !== userState.id && setIsTyping(true); }
    function onTypingStop(evt) { setIsTyping(false); }
    function onPresence(evt) { onParseState({members: [evt]}); }

    /**
     *
     *
     *
     */
    function onParseState(currState) {

      const [ { user } ] = currState.members.filter(e => e.user.id !== userState.id);
      console.log(`user`, JSON.stringify(user, null, 2));
      if (user.online) return setOnlineStatus('online');
      if (user.last_active) return setOnlineStatus(dayjs(user.last_active).calendar(null, TIME_ONLINE));
      if (user.updated_at) return setOnlineStatus(dayjs(user.updated_at).calendar(null, TIME_ONLINE));
      setOnlineStatus(dayjs(user.created_at).calendar(null, TIME_ONLINE));
    }
  }

  /**
   *
   *
   */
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


// /**
//  *
//  *
//  *
//  */
// export function useWatchChannel(opts) {
//
//   const [ channel, setChannel ] = React.useState();
//   const [ messages, setMessages ] = React.useState();
//   React.useEffect(onInitConnectionAttach, []);
//
//   /**
//    *
//    *
//    *
//    */
//   return {
//     messages,
//     channel,
//     onSend
//   };
//
//   /**
//    *
//    *
//    *
//    */
//   async function onSend(txt) {
//
//     const payload = { channel, message: txt };
//     const newMessage = await sb.sendUserMessage(payload);
//     setMessages(prev => ([newMessage, ...(prev || [])]));
//   }
//
//   /**
//    *
//    *
//    *
//    */
//   function onInitConnectionAttach() {
//
//     const instance = sb.getInstance();
//     const store = new instance.ChannelHandler();
//     store.onReadReceiptUpdated = onReadReceiptUpdated;
//     store.onMessageReceived = onMessageReceived;
//     instance.addChannelHandler('channel_handler', store);
//
//     /**
//      *
//      *
//      *
//      */
//     (async function() {
//
//       const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
//       const ids = opts.othersIds.concat(opts.id);
//       const userChat = await sb.connect({userId: opts.id, userToken: token});
//       const currChannel = await sb.createChannel({userIds: ids});
//       const query = currChannel.createPreviousMessageListQuery();
//       const responseQuery = await sb.getMessages(query);
//
//       RN.unstable_batchedUpdates(() => {
//         setMessages(responseQuery);
//         setChannel(currChannel);
//       });
//     }());
//
//     /**
//      *
//      *
//      *
//      */
//     function onMessageReceived(msgChannel, msg) {
//       setMessages(prev => ([msg, ...(prev || [])]));
//     }
//
//     /**
//      *
//      *
//      *
//      */
//     function onReadReceiptUpdated(currChannel) {}
//
//     /**
//      *
//      *
//      *
//      */
//     return () => instance.removeChannelHandler('channel_handler');
//   }
// }
