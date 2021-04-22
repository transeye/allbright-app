/**
 *
 *
 *
 */
import React from 'react';
import RN from 'react-native';
import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as u from './index';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as Atoms from '../atoms';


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
  const [ messages, setMessages ] = React.useState(opts.messages.map(toChatPaneFormat));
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

    (async function getChannelConnection() {
      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) await client.connectUser({id: userState.id}, token);
      await currChannel.markRead();
    })();

    currChannel.on('typing.start', onTypingStart);
    currChannel.on('typing.stop', onTypingStop);
    currChannel.on('message.new', onNewMessage);

    return () => {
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
