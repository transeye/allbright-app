import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions, StatusBar, ActivityIndicator } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as utils from '../utils';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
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
const IMAGE_HEIGHT = DeviceInfo.hasNotch() ? 210 : 170;
const NOTCH = DeviceInfo.hasNotch();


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
  const [ isRsvpLoading, setIsRsvpLoading ] = React.useState(false);
  const [ isSubViewOpen, setIsSubViewOpen ] = React.useState(false);
  const [ users, setUsers ] = React.useState();
  React.useEffect(() => { getUsers(); }, []);
  const img = { uri: info.cardImage ?? info.heroImage };
  const maxLetter = DeviceInfo.hasNotch() ? 30 : 25;
  const time = getParseTime();

  return (
    <S.SafeArea>
      {isSubViewOpen && <RsvpSubView setIsOpen={setIsSubViewOpen} />}
      <BasicHeader name={utils.trimStr(info.title, maxLetter)} />
      <S.ScrollView>
        <S.ImageContainer>
          <FastImage
            style={SS.img}
            resizeMode={'cover'}
            source={img}
          />
          <S.BlurWrapper tint="dark" intensity={90}>
            <FastImage
              style={SS.img}
              resizeMode={'contain'}
              source={img}
            />
          </S.BlurWrapper>
        </S.ImageContainer>
        <S.InnerContainer>
          <T.H3>{info.title}</T.H3>
          <U.Space height={NOTCH ? 20 : 15} />
          <T.C>TIME & DATE</T.C>
          <U.Space height={NOTCH ? 5 : 3} />
          <T.CM>{time}</T.CM>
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
        <Button isLoading={isRsvpLoading} onPress={onRsvp}>
          RSVP
        </Button>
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
      <SU.Container key={elm.id}>
        <ImageInitials onPress={() => nav.navigate('Profile', elm)} size={'pxl'} {...elm} />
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
   *
   */
  async function onRsvp() {

    console.log('onRsvp');
    // setIsRsvpLoading(true);
    // await firebase.path('events', );
    setIsSubViewOpen(true);
  }
}


/**
 *
 *
 *
 */
function RsvpSubView(props) {

  const [ isVisi, setIsVisi ] = React.useState(true);

  return (
    <SubMode onClose={() => props.setIsOpen(false)} flex={NOTCH ? 15 : 20}>
      <S.SubModeClose onPress={() => props.setIsOpen(false)}>
        <I.Cross width={25} height={25} />
      </S.SubModeClose>
      <S.InnerSubMode>
        <T.H2>You've RSVP'd to this event.</T.H2>
        <U.Space height={NOTCH ? 20 : 10} />
        <T.CM style={{textAlign: 'center'}}>
          We’ll send you a reminder 1 hour before the
          event starts. Add yourself to the RSVP list
          so other members can connect with you.
        </T.CM>
        <U.Space height={35} />
        <Tick isTrue={isVisi} onChange={() => setIsVisi(!isVisi)}>
          INCLUDE ME IN RSVP LIST
        </Tick>
        <S.Button name={'OK'} onPress={() => {}} />
      </S.InnerSubMode>
    </SubMode>
  );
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
  padding-top: ${NOTCH ? 80 : 70}px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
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

SU.Container = styled.View`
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
