
import * as Notifications from 'expo-notifications';
import * as Sentry from '@sentry/react-native';
import { StreamChat } from 'stream-chat';
import DeviceInfo from 'react-native-device-info';

import config from '../../config';
import * as f from './firebase';

export default async function confirmDeviceToken(userState = {}) {
    const isEmulator = await DeviceInfo.isEmulator();
    if (isEmulator) {return userState;}

    try {
        const { data, type } = await Notifications.getDevicePushTokenAsync();

        const iOSTokens = userState?.pushTokens?.filter(token => token.type === 'ios');
        let tokenExists = false;
        for (let i = 0; i < iOSTokens?.length; i++) {
            if (iOSTokens[i].data === data) {
                tokenExists = true;
                break;
            }
        }

        if (!tokenExists) {
            const updateUser = {
                update: { name: `projects/${config.FIREBASE.projectId}/databases/(default)/documents/users/${userState.id}` },
                updateMask: { fieldPaths: [] },
                currentDocument: { exists: true },
                updateTransforms: [{
                  fieldPath: 'pushTokens',
                  appendMissingElements: {
                    values: [{
                      mapValue: {
                        fields: {
                          data: { stringValue: data },
                          type: { stringValue: type },
                        },
                      },
                    }],
                  },
                }],
              };

            const client = StreamChat.getInstance(config.STREAM_PUBLIC);
            await client.addDevice(data, 'apn', userState.id);
            await f.commit([updateUser]);
            const nextUserState = await f.get('users', userState.id);
            return nextUserState;

        } else {return userState;}

    } catch (err){
        console.log(err);
        Sentry.captureException(err);
    }
}
