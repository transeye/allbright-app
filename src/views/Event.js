import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, Dimensions, ActivityIndicator, ActionSheetIOS } from 'react-native';
import * as Notifications from 'expo-notifications';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import { Video } from 'expo-av';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import updateLocalePlugin from 'dayjs/plugin/updateLocale';
import relativeTimePlugin from 'dayjs/plugin/relativeTime';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as utils from '../utils';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import confirmDeviceToken from '../utils/confirmDeviceToken';
import { Tick } from '../components/Input';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import SubMode from '../components/SubMode';
import * as Cards from '../components/Cards';
import Select from '../components/Select';
import axios from 'axios';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);


dayjs.extend(updateLocalePlugin);
dayjs.extend(relativeTimePlugin);


/**
 *
 *
 *  Resources:
 *  - https://day.js.org/docs/en/customization/relative-time
 */
const relativeTime = {
  future: 'in %s',
  past: '%s',
  s:    '%ds',
  m:    '%dM',
  mm:   '0H %dM',
  h:    '1H %dM',
  hh:   '%d hours',
  d:    '1 day',
  dd:   '%d days',
  w:    '%d week',
  ww:   '%d weeks',
  M:    '%d days',
  MM:   '%dm',
  y:    'a year',
  yy:   '%d years',
};

const NOTCH = DeviceInfo.hasNotch();
const IMAGE_HEIGHT = NOTCH ? 210 : 170;
const MAX_LETTER = NOTCH ? 30 : 25;
const IS_EMULATOR = DeviceInfo.isEmulator();



export default function Event(props) {

  const nav = Navi.useNavigation();
  const videoRef = React.useRef(null);
  const [ userState, setUserState ] = Recoil.useRecoilState(Atoms.userState);
  const [ event, setEvent ] = React.useState(!props.route.params.eventId && props.route.params);
  const [ guestsCount, setGuestsCount ] = React.useState();
  const [ videoUrl, setVideoUrl ] = React.useState();
  const [ isRsvpLoading, setIsRsvpLoading ] = React.useState(false);
  const [ isSubViewOpen, setIsSubViewOpen ] = React.useState(false);
  const [ users, setUsers ] = React.useState();
  React.useEffect(() => {
    const getEventData = async () => {
      if (props.route.params.eventId) {
        const eventData = await f.get('events', props.route.params.eventId);
        setEvent(eventData);
      }
    };
    getEventData();
  }, [props.route.params.eventId]);
  React.useEffect(() => { getUsers(); }, [event]);
  React.useEffect(() => { getVideoRaw(); }, []);

  const isExclusive = !!event?.exclusiveGroups?.length;
  const userHasAccess = event?.exclusiveGroups?.some(groupId => userState?.groups?.includes(groupId));
  const isIncluded = !isExclusive || userHasAccess;

  if (!event || !isIncluded) {return null;}

  const isPhysical = event.isDigitalOrPhysical === 'PHYSICAL EVENT';
  const isFreeForThisMember = event.isFreeForMember && userState.isPaid;
  const isCostAndNeedsPayment = +event.clubPlusAmount && (!isFreeForThisMember || isPhysical);
  const showGuestSelect = isPhysical && event.clubPlusGuests > 0 && !isCostAndNeedsPayment;
  const GUEST_OPTS = [ ...Array(+(event.clubPlusGuests ?? 0)).keys()];
  const hasPaid = !!event.attendees?.find(a => a.id === userState.id)?.paymentId;
  const now = dayjs().unix();
  const isWithinTwoDays = (event.startTime - now) < (86400 * 2);

  return (
    <S.SafeArea>
      {isSubViewOpen && <RsvpSubView setIsOpen={setIsSubViewOpen} />}
      <BasicHeader name={utils.trimStr(event.title, MAX_LETTER)} />
      {!!event.recordedEventVideoUrl && getMaybeVideoComp()}
      <S.ScrollView>
        {!event.recordedEventVideoUrl && getMaybeCoverComp()}
        <S.InnerContainer>
          <T.H4>{event.title}</T.H4>
          <U.Space height={NOTCH ? 20 : 15} />
          <T.CM>TIME & DATE</T.CM>
          <U.Space height={NOTCH ? 5 : 3} />
          <T.CM>{getParseTime()}</T.CM>
          <U.Space height={NOTCH ? 20 : 15} />
          <U.Row>
            <S.SafeArea>
              <T.CM>LOCATION</T.CM>
              <U.Space height={NOTCH ? 5 : 3} />
              <T.CM weight={'bold'}>{event.location}</T.CM>
            </S.SafeArea>
            {showGuestSelect && (
              <>
                <T.CM>Guests:</T.CM>
                <U.Space width={20} />
                <Select
                  value={guestsCount}
                  options={GUEST_OPTS}
                  onSelect={setGuestsCount}
                  placeholder={'Select  '}
                />
              </>
            )}
          </U.Row>
          <U.Space height={20} />
          <T.CL>
            {event.description}
          </T.CL>
        </S.InnerContainer>
        <S.RowContainer>
          <T.H5>Attendees ({event?.attendees?.length})</T.H5>
          <TinyButton onPress={onSeeAttendees}>See all</TinyButton>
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


  function getMaybeVideoComp() {

    const subProps = {
      key: videoUrl,
      ref: videoRef,
      source: {uri: videoUrl},
      useNativeControls: true,
      resizeMode: 'contain',
    };

    return (
      <S.VideoContainer>
        <ActivityIndicator />
        {videoUrl && <S.Video {...subProps} />}
      </S.VideoContainer>
    );
  }


  function getMaybeCoverComp() {

    return (
      <S.ImageContainer>
        <FastImage
          style={SS.img}
          resizeMode={'cover'}
          source={{uri: event.cardImage ?? event.heroImage}}
        />
        <S.BlurWrapper tint="dark" intensity={90}>
          <FastImage
            style={SS.img}
            resizeMode={'contain'}
            source={{uri: event.cardImage ?? event.heroImage}}
          />
        </S.BlurWrapper>
      </S.ImageContainer>
    );
  }


  function getUserInfo(elm) {

    const subProps = { key: elm.id, ...elm };
    return (<Cards.Sister {...subProps} />);
  }


  async function getVideoRaw() {

    if (!event.recordedEventVideoUrl) {return;}
    const [ , VIMEO_ID ] = event.recordedEventVideoUrl.match(/https:\/\/vimeo.com\/(\d*)\/?/);
    const PATH_URL = `https://player.vimeo.com/video/${VIMEO_ID}/config`;
    const data = await (await fetch(PATH_URL)).json();
    const HLS = data.request.files.hls;
    setVideoUrl(HLS.cdns[HLS.default_cdn].url);
  }


  function getButtonState() {

    dayjs.updateLocale('en', {relativeTime});
    const isStarted = now > Number(event.startTime);
    const isFinished = now > Number(event.endTime);
    const inProgress = isStarted && !isFinished;
    const amAttendee = userState?.events?.includes(event.id);
    const forTotal = (total, attendee) => total + 1 + (+attendee.guests || 0);
    const totalAttendees = event.attendees?.reduce(forTotal, 0);
    const isFull = totalAttendees >= event.ticketCapacity;

    if (amAttendee && inProgress) {return <Button name="Event live: join now" isSecondary onPress={onLaunchEvent} />;}

    if (amAttendee && !isStarted) {
      const countdownStr = !isFinished ? `Event live in: ${dayjs.unix(event.startTime).toNow()}` : '';

      return (
        <React.Fragment>
          <Button isLoading={isRsvpLoading} name={countdownStr} isSecondary style={SS.btn} />
          <Button isSecondary onPress={onOptions} style={SS.sml}>
            <I.ThreeDots />
          </Button>
        </React.Fragment>
      );
    }

    if (isFinished) {return <Button name="Event was live" isSecondary onPress={() => {}} />;}

    if (!isAvailableToMe()) {

      if (event.memberAccess === 'DIGITAL') {

        return (
          <Button onPress={() => nav.navigate('Subscribe')}>
            UPGRADE TO UNLOCK
            <U.Space width={5} />
            <I.Lock style={{marginTop: -2}} fill="white" />
          </Button>
        );
      } else {

        return (
          <Button onPress={() => RN.Linking.openURL('http://promo.allbrightcollective.com/visit-mayfair/')}>
            UPGRADE TO UNLOCK
            <U.Space width={5} />
            <I.Lock style={{marginTop: -2}} fill="white" />
          </Button>
        );

      }
    }

    if (isFull) {return <Button name="Event full" isSecondary onPress={() => {}} />;}

    if (isCostAndNeedsPayment) {
      const countdownStr = !isFinished ? `Event live in: ${dayjs.unix(event.startTime).toNow()}` : '';

      return <Button name={amAttendee ? countdownStr : 'Buy tickets on web'} onPress={onLaunchWebEvent} />;
    }

    return <Button name="RSVP" isLoading={isRsvpLoading} onPress={onRsvp} />;


    function isAvailableToMe() {

      if (event.isFree) {return true;}

      switch (event.memberAccess) {
        case 'REGISTERED': return true;
        case 'CLUB': return userState.isClub;
        default: return userState.isPaid;
      }
    }


    function onOptions() {

      const opts = {
        cancelButtonIndex: 0,
        destructiveButtonIndex: 2,
      };

      opts.options = (hasPaid && isWithinTwoDays) ?
        [ 'Cancel', 'Resend invite email' ] :
        [ 'Cancel', 'Resend invite email', 'Leave' ]
      ;

      ActionSheetIOS.showActionSheetWithOptions(opts, idx => {
        if (idx === 0) {return;}
        if (idx === 2) {return onLeave();}
      });
    }
  }


  async function getUsers() {

    if (!event.attendees) {return;}
    const ids = event?.attendees?.slice(0, 100).map(elm => elm.id ?? elm);

    const usersRaw = await (await fetch(`${config.BASE_PATH}/api/users`, {
      method: 'POST',
      headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(ids),
    })).json();

    const usersNew = usersRaw?.filter(e => e)?.map(toScoreProfile)?.sort(byRank);
    setUsers(usersNew);
  }


  function toScoreProfile(elm) {

    let score = 0;
    if (elm.imageSrc) {score += 5;}
    if (elm.jobCompany) {score += 1;}
    if (elm.jobIndustry) {score += 1;}
    if (elm.jobLevel) {score += 1;}
    if (elm.jobTitle) {score += 1;}
    return { ...elm, score };
  }


  function byRank(a, b) { return b.score - a.score; }


  function getParseTime() {

    if (!event || !event.startTime || !event.endTime) {return;}
    const start = dayjs.unix(event.startTime).format('ddd D MMM, YYYY | hh:mm');
    const end = dayjs.unix(event.endTime).format('hh:mmA z');
    return start + ' - ' + end;
  }


  function onSeeAttendees() {

    const pageView = 'Event.Attendees';
    const pageOpts = { attendees: users };
    nav.navigate(pageView, pageOpts);
  }


  function onLaunchEvent() {

    if (!event.linkUrl) {return;}
    RN.Linking.openURL(event.linkUrl);
  }


  function onLaunchWebEvent() {

    RN.Linking.openURL(`${config.BASE_PATH}/events/${event.id}`);
  }


  async function onRsvp() {

    setIsRsvpLoading(true);
    const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
    const body = {eventId: event.id, guestsCount};
    await axios.post(`${config.BASE_PATH}/api/event.join`, body, {headers});
    const nextUserState = await f.get('users', userState.id);
    const nextInfo = await f.get('events', event.id);

    await analytics().logEvent('Events', {
      action: 'Click RSVP',
      label: event.title,
    });

    RN.unstable_batchedUpdates(() => {
      setEvent(nextInfo);
      setIsRsvpLoading(false);
      setIsSubViewOpen(true);
      setUserState(nextUserState);
    });
  }


  async function onLeave() {

    setIsRsvpLoading(true);
    const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
    const body = {eventId: event.id};
    if (hasPaid) {await axios.post(`${config.BASE_PATH}/api/event.refund`, body, {headers});} else {await axios.post(`${config.BASE_PATH}/api/event.leave`, body, {headers});}

    const nextInfo = await f.get('events', event.id);
    const nextUserState = await f.get('users', userState.id);

    RN.unstable_batchedUpdates(() => {
      setEvent(nextInfo);
      setIsRsvpLoading(false);
      setIsSubViewOpen(false);
      setUserState(nextUserState);
    });
  }
}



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
        <T.H3>You've RSVP'd to this event.</T.H3>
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


  async function onAcceptNotify() {

    if (IS_EMULATOR) {return setHasNotify(!hasNotify);}
    const nextPerm = await onAskPermission();
    if (!nextPerm.granted) {return;}
    setHasNotify(true);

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
      if (currPerm.granted) {
        await confirmDeviceToken(userState, 'ev1');
        return currPerm;
      }

      const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
      const resAction = await Notifications.requestPermissionsAsync(opts);
      if (resAction.granted) {
        await confirmDeviceToken(userState, 'ev2');
        return resAction;
      }
      return resAction;
    }
  }
}



const SS = StyleSheet.create({
  img: { width: Dimensions.get('window').width, height: IMAGE_HEIGHT },
  shadow: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 1, shadowRadius: 10 },
  center: { textAlign: 'center' },
  btn: { flex: 1 },
  sml: { width: 60, marginLeft: 15 },
});



const S = {};

S.SafeArea = styled.View`
  position: relative;
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingBottom: NOTCH ? 120 : 100,
  }],
}))`
`;

S.VideoContainer = styled.View`
  position: relative;
  height: 200px;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
`;

// S.Video = styled.View`
S.Video = styled(Video)`
  position: absolute;
  top: 0;
  height: 200px;
  width: 100%;
  background: ${p => p.theme.bg.card};
  background: transparent;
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
  background: ${p => p.theme.bg.card};
  shadow-color: ${p => p.theme.isDark ? 'rgb(242, 231, 223)' : 'rgba(82, 61, 43, 0.5)'};
`;

S.RowContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0px 15px;
`;

S.SideScroll = styled.ScrollView.attrs(() => ({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: [{
    paddingLeft: 15,
    paddingRight: 5,
  }],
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
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.Button = styled(Button)`
  margin-top: auto;
  margin-bottom: ${NOTCH ? 25 : 0}px;
`;



const SU = {};

SU.Container = styled.TouchableOpacity`
  width: 200px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
  margin-right: 10px;
  padding: 20px 0px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.overlay};
  border-width: 0.5px;
`;
