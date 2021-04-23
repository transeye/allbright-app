import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, Dimensions, StatusBar, ActivityIndicator, ActionSheetIOS } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import updateLocalePlugin from 'dayjs/plugin/updateLocale';
import relativeTimePlugin from 'dayjs/plugin/relativeTime';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as utils from '../utils';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import { Tick } from '../components/Input';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import SubMode from '../components/SubMode';


/**
 *
 *
 *
 */
dayjs.extend(updateLocalePlugin);
dayjs.extend(relativeTimePlugin);


/**
 *
 *
 *  Resources:
 *  - https://day.js.org/docs/en/customization/relative-time
 */
const relativeTime = {
  past: '%s',
  s:    '%ds',
  m:    '%dM',
  mm:   '0H %dM',
  h:    '1H %dM',
  hh:   '%d HOURS',
  d:    '1 DAY',
  dd:   '%d DAYS',
  M:    '%d DAYS',
  MM:   '%dm',
};


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const IMAGE_HEIGHT = NOTCH ? 210 : 170;
const MAX_LETTER = NOTCH ? 30 : 25;


/**
 *
 *
 *
 *
 *
 */
export default function Event(props) {

  const info = props.route.params;
  const nav = Navi.useNavigation();
  const [ userState, setUserState ] = Recoil.useRecoilState(Atoms.userState);
  const [ isRsvpLoading, setIsRsvpLoading ] = React.useState(false);
  const [ isSubViewOpen, setIsSubViewOpen ] = React.useState(false);
  const [ users, setUsers ] = React.useState();
  React.useEffect(() => { getUsers(); }, []);

  return (
    <S.SafeArea>
      {isSubViewOpen && <RsvpSubView setIsOpen={setIsSubViewOpen} />}
      <BasicHeader name={utils.trimStr(info.title, MAX_LETTER)} />
      <S.ScrollView>
        <S.ImageContainer>
          <FastImage
            style={SS.img}
            resizeMode={'cover'}
            source={{uri: info.cardImage ?? info.heroImage}}
          />
          <S.BlurWrapper tint="dark" intensity={90}>
            <FastImage
              style={SS.img}
              resizeMode={'contain'}
              source={{uri: info.cardImage ?? info.heroImage}}
            />
          </S.BlurWrapper>
        </S.ImageContainer>
        <S.InnerContainer>
          <T.H3>{info.title}</T.H3>
          <U.Space height={NOTCH ? 20 : 15} />
          <T.C>TIME & DATE</T.C>
          <U.Space height={NOTCH ? 5 : 3} />
          <T.CM>{getParseTime()}</T.CM>
          <U.Space height={NOTCH ? 20 : 15} />
          <T.C>LOCATION</T.C>
          <U.Space height={NOTCH ? 5 : 3} />
          <T.CMB color={'#06BDB6'}>{info.location}</T.CMB>
          <U.Space height={20} />
          <T.CL opacity={1} color={'rgb(0, 0, 0)'}>
            {info.description}
          </T.CL>
        </S.InnerContainer>
        <S.RowContainer>
          <T.H4>Attendees ({info.attendees.length})</T.H4>
          <TinyButton onPress={onSeeAttendees}>
            SEE ALL
          </TinyButton>
        </S.RowContainer>
        <S.SideScroll>
          {users?.slice(0, 5).map(getUserInfo)}
        </S.SideScroll>
      </S.ScrollView>
      <S.SubContainer style={SS.shadow}>
        {getButtonState()}
      </S.SubContainer>
    </S.SafeArea>
  );

  /**
   *
   *
   *
   */
  function getUserInfo(elm) {

    return (
      <SU.Container key={elm.id} onPress={() => nav.navigate('Profile', elm)}>
        <ImageInitials size={'pxl'} {...elm} />
        <U.Space height={10} />
        <T.H4 style={SS.center}>
          {elm.displayName}
        </T.H4>
        <U.Space height={5} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.jobTitle}
        </T.C>
        <U.Space height={5} />
        <T.C style={SS.center} color={'rgb(65, 65, 67)'} opacity={0.7}>
          {elm.jobCompany?.toUpperCase()}
        </T.C>
        <U.Space height={30} />
      </SU.Container>
    );
  }

  /**
   *
   *
   *
   */
  function getButtonState() {

    dayjs.updateLocale('en', {relativeTime});
    const now = dayjs().unix();
    const isStarted = now > Number(info.startTime);
    const isFinished = now > Number(info.endTime);
    const inProgress = isStarted && !isFinished;
    const amAttendee = info.attendees.includes(userState.id) && userState.events.includes(info.id);
    // console.log(`amAttendee`, amAttendee);

    if (amAttendee && !isStarted) {
      const text = `EVENT LIVE IN: ${dayjs.unix(info.startTime).fromNow(true)}`;
      return (
        <React.Fragment>
          <Button isLoading={isRsvpLoading} name={text} isTertiary={true} style={SS.btn} />
          <Button onPress={onOptions} style={SS.sml}>
            <I.ThreeDots />
          </Button>
        </React.Fragment>
      );
    }

    if (amAttendee && inProgress) {
      const text = `EVENT LIVE: JOIN NOW`;
      return <Button name={text} isTertiary={true} onPress={() => {}} />;
    }

    if (isFinished) {
      const text = `EVENT WAS LIVE`;
      return <Button name={text} isTertiary={true} onPress={() => {}} />;
    }

    if (!userState.isPaid) {
      return (
        <Button onPress={() => nav.navigate('Subscribe')}>
          UPGRADE TO UNLOCK
          <U.Space width={5} />
          <I.Lock style={{marginTop: -2}} fill={'white'} />
        </Button>
      );
    }

    return (<Button name="RSVP" isLoading={isRsvpLoading} onPress={onRsvp} />);
  }

  /**
   *
   *
   *
   */
  function onOptions() {

    const otps = {
      options: [ 'Cancel', 'Resend invite email', 'Leave' ],
      cancelButtonIndex: 0,
      destructiveButtonIndex: 2,
    };

    ActionSheetIOS.showActionSheetWithOptions(otps, idx => {
      if (idx === 0) return;
      if (idx === 2) return onLeave();
    });
  }

  /**
   *
   *
   *
   */
  async function getUsers() {

    const PATH_URL = `${config.BASE_ANALYTICS}/query/users`;
    const opts = { method: 'POST', body: JSON.stringify(info.attendees) };
    const usersRaw = await (await fetch(PATH_URL, opts)).json();
    const users = usersRaw?.filter(e => e)?.map(toScoreProfile)?.sort(byRank);
    setUsers(users);
  }

  /**
   *
   *
   *
   */
  function toScoreProfile(elm) {

    let score = 0;
    if (elm.imageSrc) score += 5;
    if (elm.jobCompany) score += 1;
    if (elm.jobIndustry) score += 1;
    if (elm.jobLevel) score += 1;
    if (elm.jobTitle) score += 1;
    return { ...elm, score };
  }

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
  function getParseTime() {

    if (!info) return;
    const start = dayjs.unix(info.startTime).format('ddd D MMM, YYYY | hh:mm');
    const end = dayjs.unix(info.endTime).format('hh:mmA');
    return start + ' - ' + end;
  }

  /**
   *
   *
   *
   */
  function onSeeAttendees() {

    const pageView = 'Event.Attendees';
    const pageOpts = { attendees: users };
    nav.navigate(pageView, pageOpts);
  }

  /**
   *
   *
   *  removeAllFromArray vs appendMissingElements
   */
  async function onRsvp() {

    const updateToEvents = {
      update: { name: 'projects/allbright-496e8/databases/(default)/documents/events/' + info.id },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: 'attendees',
        appendMissingElements: {
          values: [{stringValue: userState.id }]
        }
      }]
    };

    const updateToUser = {
      update: { name: 'projects/allbright-496e8/databases/(default)/documents/users/' + userState.id },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: 'events',
        appendMissingElements: {
          values: [{stringValue: info.id }]
        }
      }]
    };

    setIsRsvpLoading(true);
    await f.commit([updateToEvents, updateToUser]);
    const nextUserState = await f.get('users', userState.id);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(nextUserState));

    RN.unstable_batchedUpdates(() => {
      setIsRsvpLoading(false);
      setIsSubViewOpen(true);
      setUserState(nextUserState);
    });
  }

  /**
   *
   *
   *
   */
  async function onLeave() {

    const updateToEvents = {
      update: { name: 'projects/allbright-496e8/databases/(default)/documents/events/' + info.id },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: 'attendees',
        removeAllFromArray: {
          values: [{stringValue: userState.id }]
        }
      }]
    };

    const updateToUser = {
      update: { name: 'projects/allbright-496e8/databases/(default)/documents/users/' + userState.id },
      updateMask: { fieldPaths: [] },
      currentDocument: { exists: true },
      updateTransforms: [{
        fieldPath: 'events',
        removeAllFromArray: {
          values: [{stringValue: info.id }]
        }
      }]
    };

    setIsRsvpLoading(true);
    await f.commit([updateToEvents, updateToUser]);
    const nextUserState = await f.get('users', userState.id);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(nextUserState));

    RN.unstable_batchedUpdates(() => {
      setIsRsvpLoading(false);
      setIsSubViewOpen(false);
      setUserState(nextUserState);
    });
  }
}


/**
 *
 *
 *
 */
function RsvpSubView(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isVisi, setIsVisi ] = React.useState(true);
  const [ hasNotify, setHasNotify ] = React.useState(false);

  return (
    <SubMode onClose={() => props.setIsOpen(false)} flex={NOTCH ? 15 : 20}>
      {/*
      <S.SubModeClose onPress={() => props.setIsOpen(false)}>
        <I.Cross width={25} height={25} />
      </S.SubModeClose>
      */}
      <S.InnerSubMode>
        <T.H2>You've RSVP'd to this event.</T.H2>
        <U.Space height={NOTCH ? 20 : 10} />
        <T.CM style={{textAlign: 'center'}}>
          We’ll send you a reminder 1 hour before the
          event starts. Add yourself to the RSVP list
          so other members can connect with you.
        </T.CM>
        <U.Space height={35} />
        <S.TicksContainer>
          <Tick isTrue={isVisi} onChange={() => setIsVisi(!isVisi)}>
            INCLUDE ME IN RSVP LIST
          </Tick>
          <U.Space height={15} />
          <Tick isTrue={hasNotify} onChange={onAcceptNotify}>
            NOTIFY ME WHEN THE EVENT IS STARTING
          </Tick>
        </S.TicksContainer>
        <S.Button name={'OK'} onPress={() => props.setIsOpen(false)} />
      </S.InnerSubMode>
    </SubMode>
  );

  /**
   *
   *
   *
   */
  async function onAcceptNotify() {

    const nextPerm = await onAskPermission();
    if (!nextPerm.granted) return;

    /**
     *
      {
        "status": "granted",
        "granted": true,
        "canAskAgain": true,
        "expires": "never",
        "ios": {
          "status": 2,
          "allowsBadge": true,
          "allowsAnnouncements": null,
          "alertStyle": 1,
          "allowsDisplayInCarPlay": null,
          "allowsPreviews": 1,
          "allowsDisplayInNotificationCenter": true,
          "allowsAlert": true,
          "allowsCriticalAlerts": null,
          "providesAppNotificationSettings": false,
          "allowsDisplayOnLockScreen": true,
          "allowsSound": true
        },
      }
     *
     */
    async function onAskPermission() {

      const currPerm = await Notifications.getPermissionsAsync();
      if (currPerm.granted) { onPushToken(); return currPerm; }

      const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
      const resAction = await Notifications.requestPermissionsAsync(opts);
      if (resAction.granted) { onPushToken(); return resAction; }
      onShowDenyMessage();
      return resAction;
    }

    /**
     *
     *
     *
     */
    async function onPushToken() {

      const { data, type } = await Notifications.getDevicePushTokenAsync();

      const updateUser = {
        update: { name: 'projects/allbright-496e8/databases/(default)/documents/users/' + userState.id },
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
                }
              }
            }]
          }
        }]
      };

      const client = StreamChat.getInstance(config.STREAM_PUBLIC);
      await client.addDevice(data, 'apn', userState.id);
      await f.commit([updateUser]);
    }

    /**
     *
     *
     *
     */
    function onShowDenyMessage() {

    }
  }
}


/**
 *
 *
 *
 */
function PlaceContainer(props) {

  return (
    <S.PlaceContainer>
      <ActivityIndicator size="large" />
    </S.PlaceContainer>
  );
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: { width: Dimensions.get('window').width, height: IMAGE_HEIGHT },
  shadow: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 1, shadowRadius: 10 },
  center: { textAlign: 'center' },
  btn: { flex: 1 },
  sml: { width: 60, marginLeft: 15, backgroundColor: 'rgba(250, 125, 0, 0.5)' },
});


/**
 *
 *
 *
 */
const S = {}

S.SafeArea = styled.View`
  position: relative;
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingBottom: NOTCH ? 120 : 100,
  }]
}))`

`;

S.PlaceContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.ImageContainer = styled.View`
  position: relative;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: ${IMAGE_HEIGHT}px;
`;

S.BlurWrapper = styled(BlurView)`
  position: absolute;
  width: 100%;
  height: ${IMAGE_HEIGHT}px;
`;

S.InnerContainer = styled.View`
  padding: 20px 15px;
`;

S.SubContainer = styled.View`
  position: absolute;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  bottom: 0;
  width: 100%;
  padding: 10px 15px;
  height: ${NOTCH ? 100 : 65}px;
  background: ${p => p.theme.bg.primo};
  shadow-color: ${p => p.theme.isDark ? `rgb(242, 231, 223)` : `rgba(82, 61, 43, 0.5)`};
`;

S.RowContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0px 15px;
`;

S.SideScroll = styled.ScrollView.attrs(p => ({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: [{
    paddingLeft: 15,
    paddingRight: 5,
  }]
}))`

`;

S.InnerSubMode = styled.View`
  flex: 1;
  padding: 20px;
  padding-top: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

S.TicksContainer = styled.View`

`;

S.SubModeClose = styled.TouchableOpacity`
  z-index: 1;
  position: absolute;
  top: 15px;
  right: 15px;
  width: 35px;
  height: 35px;
  border-radius: 20px;
  background: ${p => p.theme.bg.due};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.Button = styled(Button)`
  margin-top: auto;
  margin-bottom: ${NOTCH ? 25 : 0}px;
`;


/**
 *
 *
 *
 */
const SU = {};

SU.Container = styled.TouchableOpacity`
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
