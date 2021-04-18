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
import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 *
 */
export function useConnections() {

  // console.log(`useConnections`);
  const [ accept, setAccept ] = React.useState();
  const [ pendin, setPendin ] = React.useState();
  const [ reject, setReject ] = React.useState();
  const [ ids, setIds ] = React.useState();
  return { accept, pendin, reject, ids };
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
  const [ messages, setMessages ] = React.useState(opts.messages ?? []);
  const [ channel, setChannel ] = React.useState();
  React.useEffect(onAttach, []);

  return { isTyping, onlineStatus, channel, onSend, messages };

  /**
   *
   *
   *
   */
  function onAttach() {

    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    // console.log(`client._user`, client._user);

    (async () => {

      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) await client.connectUser({id: userState.id}, token);
    })();
  }

  /**
   *
   *
   *
   */
  function onSend() {}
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
