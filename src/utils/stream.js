/**
 *
 *
 *
 */
'use strict';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as stream from 'getstream';
import { StreamChat } from 'stream-chat';
import config from '../../config';
import * as c from '../constants';


/**
 *
 *
 *
 */
export const connect = async () => {

  const accessToken = await AsyncStorage.getItem(c.FEED_TOKEN);
  return stream.connect(config.STREAM_PUBLIC, accessToken, config.STREAM_APP_ID);
};


/**
 *
 *
 *
 */
export const getPublic = async id => {

  const client = await connect();
  const opts = {limit: 30, reactions: { recent: true, counts: true }};
  return await client?.feed('public', id).get(opts);
};


/**
 *
 *
 *
 */
export const userUpdate = async (id, payload) => {

  const clientChat = StreamChat.getInstance(config.STREAM_PUBLIC);
  const clientFeed = await connect();
  const { data } = await clientFeed.user(id).get();
  await clientFeed.user(id).update({...data, ...payload});
  await clientChat.partialUpdateUser({id: id, set: payload});
};


/**
 *
 *
 *
 */
export const getChannels = async () => {


};
