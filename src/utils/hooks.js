/**
 *
 *
 *
 */
import React from 'react';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as R from 'ramda';
import * as c from '../constants';
import * as sb from '../utils/sendbird';


/**
 *
 *
 *
 */
export function useConnection() {

  return {};
}


/**
 *
 *
 *
 */
export function useWatchChannel(opts) {

  const [ channel, setChannel ] = React.useState();
  const [ messages, setMessages ] = React.useState();
  React.useEffect(onInitConnectionAttach, []);

  /**
   *
   *
   *
   */
  return {
    messages,
    channel,
    onSend
  };

  /**
   *
   *
   *
   */
  async function onSend(txt) {

    const payload = { channel, message: txt };
    const newMessage = await sb.sendUserMessage(payload);
    setMessages(prev => ([newMessage, ...(prev || [])]));
  }

  /**
   *
   *
   *
   */
  function onInitConnectionAttach() {

    const instance = sb.getInstance();
    const store = new instance.ChannelHandler();
    store.onReadReceiptUpdated = onReadReceiptUpdated;
    store.onMessageReceived = onMessageReceived;
    instance.addChannelHandler('channel_handler', store);

    /**
     *
     *
     *
     */
    (async function() {

      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      const ids = opts.othersIds.concat(opts.id);
      const userChat = await sb.connect({userId: opts.id, userToken: token});
      const currChannel = await sb.createChannel({userIds: ids});
      const query = currChannel.createPreviousMessageListQuery();
      const responseQuery = await sb.getMessages(query);

      RN.unstable_batchedUpdates(() => {
        setMessages(responseQuery);
        setChannel(currChannel);
      });
    }());


    /**
     *
     *
     *
     */
    function onMessageReceived(msgChannel, msg) {
      setMessages(prev => ([msg, ...(prev || [])]));
    }

    /**
     *
     *
     *
     */
    function onReadReceiptUpdated(currChannel) {}

    /**
     *
     *
     *
     */
    return () => instance.removeChannelHandler('channel_handler');
  }
}
