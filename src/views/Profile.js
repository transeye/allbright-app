import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, ActionSheetIOS } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import dayjs from 'dayjs';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import Example from '../assets/images/41.png';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 220;


/**
 *
 *
 *
 */
const SECTIONS = [
  { key: 'bio',           txt: 'About Me'                       },
  { key: 'jobTitle',      txt: 'Job Title'                      },
  { key: 'jobLevel',      txt: 'Job Level'                      },
  { key: 'jobCompany',    txt: 'Company'                        },
  { key: 'jobIndustry',   txt: 'Industry'                       },
  { key: 'talkToMeAbout', txt: 'Talk to me about'               },
  { key: 'goals',         txt: 'My Goals'                       },
  { key: 'instagram',     txt: 'Instagram', onPress: u.openLink },
  { key: 'website',       txt: 'Website',   onPress: u.openLink },
  { key: 'linkedin',      txt: 'Linkedin',  onPress: u.openLink },
];


/**
 *
 *
 *
 */
export default function Profile(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  const [ { contents: connIds }, setConnsIds ] = Recoil.useRecoilStateLoadable(Atoms.connIds);
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ currInfo, setCurrInfo ] = React.useState(params || {});
  const [ isLoading, setIsLoading ] = React.useState(false);
  React.useEffect(() => { onInit(); }, [userState]);
  const isMe = (currInfo.id === userState.id);

  return (
    <S.Container>
      <S.ScrollView>
        <S.Header>
          <S.IconWrapper onPress={onBack}>
            <I.ShortArrow />
          </S.IconWrapper>
          <T.H1C>{u.trimStr(currInfo?.name, 18)}</T.H1C>
          {isMe && <S.TinyButton onPress={() => nav.push('Profile.Edit')} name={'EDIT'} />}
        </S.Header>
        <S.InfoContainer>
          <FastImage
            resizeMode={'cover'}
            source={Example}
            style={SS.image}
          />
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...currInfo} />
          </S.ImageWrapper>
        </S.InfoContainer>
        <U.Space height={120} />
        <T.H2 style={{textAlign: 'center'}}>
          {currInfo?.name}
        </T.H2>
        <U.Space height={10} />
        {isMe || (
          <S.ActionContainer>
            {getActionBtn()}
            <U.Space width={10} />
            <Button isTertiary={true} onPress={onOptions} style={SS.sml}>
              <I.ThreeDots />
            </Button>
          </S.ActionContainer>
        )}
        {SECTIONS.reduce(getSection, [])}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getActionBtn() {

    const { state, isMe } = connIds[currInfo?.id] ?? {};

    if (state === 'PENDING' && isMe) return (
      <Button name={'REQUESTED'} style={SS.btn} isTertiary={true} />
    );

    if (state === 'PENDING' && !isMe) return (
      <React.Fragment>
        <Button name={'ACCEPT'} style={SS.btn} onPress={onAccept} />
        <U.Space width={10} />
        <Button name={'REMOVE'} style={SS.btn} onPress={onRemove} isTertiary={true} />
      </React.Fragment>
    );

    if (state === 'ACCEPTED') return (
      <React.Fragment>
        <Button isTertiary={true} style={SS.btn}>
          CONNECTED
        </Button>
        <U.Space width={10} />
        <Button onPress={onMessage} style={SS.btn}>
          MESSAGE
        </Button>
      </React.Fragment>
    );

    return (
      <Button isLoading={isLoading} style={SS.btn} onPress={onConnect}>
        <T.C color={'rgb(255, 255, 255)'}>CONNECT</T.C>
        <U.Space width={5} />
        <I.Profile fill={'rgb(255, 255, 255)'} />
      </Button>
    );
  }

  /**
   *
   *
   *
   */
  async function onAccept() {

    setIsLoading(true);
    await u.pause(1000);
    const currConn = {...connIds[currInfo.id], state: 'ACCEPTED'};
    await f.patch('connections', currConn.id, {state: 'ACCEPTED'});
    const nextConnsIds = { ...connIds, [currInfo.id]: currConn };
    setConnsIds(nextConnsIds);
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  async function onRemove() {}

  /**
   *
   *
   *
   */
  function getSection(acc, elm, idx) {

    if (!currInfo[elm?.key]) return acc;

    if (elm.key === 'goals') {
      acc.push(
        <S.Section key={elm.key}>
          <T.XS>{elm.txt}</T.XS>
          <SO.Container>
            {currInfo[elm.key].map(getOption)}
          </SO.Container>
        </S.Section>
      );
    } else {

      const subProps = {opacity: 1};
      if (elm.onPress) subProps.onPress = () => elm.onPress(currInfo[elm.key]);

      acc.push(
        <S.Section key={elm.key}>
          <T.XS>{elm.txt}</T.XS>
          <T.CL {...subProps}>
            {currInfo[elm.key].trim()}
          </T.CL>
        </S.Section>
      );
    }

    return acc;
  }

  /**
   *
   *
   *
   */
  function getOption(elm) {

    return (
      <SO.Option key={elm}>
        <T.CMX color={'white'} weight={'bold'}>
          {elm}
        </T.CMX>
      </SO.Option>
    )
  }

  /**
   *
   *
   *
   */
  async function onInit() {

    const data = await f.get('users', params.id);
    setCurrInfo(data);
  }

  /**
   *
   *
   *
   */
  async function onConnect() {

    const payload = {
      id: u.getRandomStr(28),
      createdAt: dayjs().unix(),
      receiverId: currInfo.id,
      requesterId: userState.id,
      state: 'PENDING',
    };

    setIsLoading(true);
    const result = await f.create('connections', payload.id, payload);
    const nextConnsIds = { ...connIds, [currInfo.id]: { isMe: true, state: 'PENDING', id: payload.id } };
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(nextConnsIds));
    setConnsIds(nextConnsIds);
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  function onBack() {
    props.navigation.goBack();
  }

  /**
   *
   *
   *
   */
  function onMessage() {
    const params = { members: [currInfo] };
    nav.navigate('ChatPane', params);
  }

  /**
   *
   *
   *
   */
  function onOptions() {

    const otps = {
      options: [ 'Cancel', 'Report' ],
      cancelButtonIndex: 0,
      destructiveButtonIndex: 1,
    };

    ActionSheetIOS.showActionSheetWithOptions(otps, idx => {
      if (idx === 0) return;
      nav.navigate('Report', { type: 'profile', profile: currInfo });
    });
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  image: {
    width: '100%',
    height: IMG_HEIGHT,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10
  },
  btn: { flex: 1 },
  sml: { width: 50 },
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  margin-top: ${NOTCH ? 50 : 25}px;
  /* border-top-width: 0.5; */
  /* border-color: ${p => p.theme.bg.due}; */
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingBottom: 80
  }]
}))`
`;

S.Header = styled.View`
  height: 50px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.InfoContainer = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${IMG_HEIGHT}px;
  background: rgb(0, 200, 0);
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

S.ImageWrapper = styled.View`
  position: absolute;
  bottom: -100px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: ${p => p.theme.bg.zero};
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
`;

S.ActionContainer = styled.View`
  display: flex;
  flex-direction: row;
`;

S.Section = styled.View`
  margin-top: 25px;
`;

S.TinyButton = styled(TinyButton)`
  margin-left: auto;

`;


/**
 *
 *
 *
 */
const SO = {};

SO.Container = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
`;

SO.Option = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px 15px;
  border-radius: 20px;
  margin: 10px 10px 0px 0px;
  border: 0.5px solid rgba(6, 189, 182, 0.3);
  background: rgb(6, 189, 182);
`;
