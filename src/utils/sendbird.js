/**
 *  Helpers around SendBird SDK to turn callback
 *  based functionality into promised based one.
 *
 *
 *
 *  Resources:
 *  - https://sendbird.com/docs/chat/v3/javascript/getting-started/about-chat-sdk
 *  - https://sendbird.com/docs/chat/v3/javascript/getting-started/install-chat-sdk
 */
import SendBird from 'sendbird';
import * as R from 'ramda';
import config from '../../config';


/**
 *
 *
 *
 */
export const getInstance = () => {

  let sendbirdInstance = SendBird.getInstance();

  if (!sendbirdInstance) {
    const APP_ID = config.SENDBIRD_APP_ID;
    sendbirdInstance = new SendBird({appId: APP_ID});
  }

  return sendbirdInstance;
};


/**
 *
 *
 *
 *  Resources:
 *  - https://sendbird.com/docs/chat/v3/javascript/guides/authentication
 */
export const connect = ({
  instance = getInstance(),
  userId,
  userToken,
} = {}) => {

  if (!userId || !userToken) return;
  return new Promise((resolve, reject) => {
    instance.connect(userId, userToken, (user, error) => {
      if (error) return reject(error);
      resolve(user);
    });
  });
};


/**
 *  Get channel list
 *
 *
 *  Resources:
 *  - https://sendbird.com/docs/chat/v3/javascript/guides/group-channel#2-retrieve-a-list-of-channels
 */
export const getChannels = ({
  instance = getInstance(),
} = {}) => {

  var channelListQuery = instance.GroupChannel.createMyGroupChannelListQuery();
  channelListQuery.includeEmpty = false;
  channelListQuery.limit = 100; // pagination limit could be set up to 100

  return new Promise((resolve, reject) => {

    if (channelListQuery.hasNext) {
      channelListQuery.next((rawList, error) => {
        if (error) {
          reject(error);
        } else {

          /**
           * Fix channels.
           *
           * Somehow it happened to see a channel where
           * one attendee created a meeting invite. The
           * meeting was created on grip and the message
           * was sent. However, the other user didn't
           * show up as a memeber in the channel and so
           * the conversation wasn't present in the chat
           * list.
           */
          const hasLastMessage = channel => !!channel.lastMessage;
          const hasOneMember = channel => channel.memberCount === 1;
          const inviterIsNotMember = channel => !R.find(R.propEq('userId', channel.inviter['userId']))(channel);
          const addInviterAsMember = channel => ({ ...channel, members: channel.members.concat(channel.inviter) });

          const list = rawList.reduce((accumulator, channel) => {

            const needsFixing = R.allPass([
              hasOneMember,
              hasLastMessage,
              inviterIsNotMember,
            ])(channel);

            if (needsFixing) {
              const fixedChannel = addInviterAsMember(channel);
              return accumulator.concat(fixedChannel);
            }

            return accumulator.concat(channel);
          }, []);

          resolve(list);
        }
      });
    } else {
      // what does it mean not to have
      // a `hasNext` property
    }
  });
};


/**
 *
 *
 *
 *  Resources:
 *
 */
export const registerAPNSPushTokenForCurrentUser = ({
  instance = getInstance(),
  token,
}) => {

  return new Promise((resolve, reject) => {
    instance.registerAPNSPushTokenForCurrentUser(token, (response, error) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};


/**
 *
 *
 *
 *
 *  Resources:
 *
 */
export const createChannel = ({
  instance = getInstance(),
  inviteUserIds = [],
  isDistinct = true,
} = {}) => {

  return new Promise((resolve, reject) => {

    instance
      .GroupChannel
      .createChannelWithUserIds(
        inviteUserIds,
        isDistinct,
        (channel, error) => {
          if (error) return reject(error);
          resolve(channel);
        },
      );
  });
};


/**
 *
 *
 *
 *  Resources:
 *
 */
export const getMessages = (previousMessageListQuery) => {

  const limit = 200;
  const reverse = true;

  return new Promise((resolve, reject) => {
    previousMessageListQuery.load(limit, reverse, (messages, error) => {
      if (error) return reject(error);
      resolve(messages);
    });
  });
};


/**
 *
 *
 *
 *
 *  Resources:
 *
 */
export const sendUserMessage = ({
  channel,
  message,
  data = '',
  type = '',
} = {}) => {

  return new Promise((resolve, reject) => {

    return channel.sendUserMessage(
      message,
      data,
      type,
      (responseMessage, error) => {
        if (error) return reject(error);
        resolve(responseMessage);
      }
    );
  });
};


/**
 *
 *
 *
 */
export const getTotalUnreadMessageCount = ({
  sendbirdInstance = getInstance(),
} = {}) => {

  return new Promise((resolve, reject) => {

    sendbirdInstance
      .GroupChannel
      .getTotalUnreadMessageCount((count, error) => {
        if (error) return reject(error);
        resolve(count);
      });
  });
};


/**
 * [setPushTemplate description]
 * @param {[type]} [sendbirdInstance=getInstance()] [description]
 * @param {[type]} template                         [description]
 */
export const setPushTemplate = ({
  instance = getInstance(),
  template
} = {}) => {

  return new Promise((resolve, reject) => {

    instance.setPushTemplate(template, (response, error) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
}


/**
 * [getPushTemplate description]
 * @param  {[type]} [sendbirdInstance=getInstance()] [description]
 * @param  {[type]} }                                [description]
 * @return {[type]}                                  [description]
 */
export const getPushTemplate = ({
  instance = getInstance(),
} = {}) => {

  return new Promise((resolve, reject) => {
    instance.getPushTemplate((response, error) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
}


/**
 * [setDoNotDisturb description]
 *
 *  Resources:
 *
 */
export const setDoNotDisturb = ({
  sendbirdInstance = getInstance(),
  doNotDisturbOn = false,
} = {}) => {

  return new Promise((resolve, reject) => {

    sendbirdInstance.setDoNotDisturb(
      doNotDisturbOn,
      0, // startHour: number,
      0, // startMin: number,
      0, // endHour: number,
      0, // endMin: number,
      'UTC', // timezone: string,
      (response, error) => {
        if (error) return reject(error);
        resolve(response);
      }
    );
  });
}


/**
 *
 * [getDoNotDisturb description]
 *
 * {
 *  "doNotDisturbOn": false,
 *  "startHour": 0,
 *  "startMin": 0,
 *  "endHour": 0,
 *  "endMin": 0,
 *  "timezone": "UTC",
 * }
 *
 *  Resources:
 *
 */
export const getDoNotDisturb = ({
  sendbirdInstance = getInstance(),
} = {}) => {

  return new Promise((resolve, reject) => {

    sendbirdInstance.getDoNotDisturb((response, error) => {
      if (error) {
        reject(error);
      } else {
        resolve(response);
      }
    });
  });
}
