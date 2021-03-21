import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions, StatusBar, ActivityIndicator } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as utils from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
const IMAGE_HEIGHT = DeviceInfo.hasNotch() ? 210 : 170;


/**
 *
 *
 *
 *
 *
 */
export default function Event(props) {

  const params = props.route.params;
  const navigation = useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const [ info, setInfo ] = React.useState({event: params});
  React.useEffect(() => { getGetInfo(); }, []);
  const img = { uri: info?.event?.cardImage?.url };
  const time = getParseTime();
  const maxLetter = DeviceInfo.hasNotch() ? 30 : 25;

  return (
    <S.SafeArea>
      <BasicHeader name={utils.trimStr(info.event.title, maxLetter)} />
      {!info ? <PlaceContainer /> : (
        <S.ScrollView onScroll={onScroll} showsVerticalScrollIndicator={false}>
          <S.ImageContainer>
            <FastImage style={SS.img} resizeMode={'cover'} source={img} />
            <S.BlurWrapper tint="dark" intensity={90}>
              <FastImage style={SS.img} resizeMode={'contain'} source={img} />
            </S.BlurWrapper>
          </S.ImageContainer>
          <S.InnerContainer>
            <T.H3>{info.event.title}</T.H3>
            <T.C>TIME & DATE</T.C>
            <T.CM>{time}</T.CM>
            <T.C>LOCATION</T.C>
            <T.CMB>{info.event.location}</T.CMB>
            <U.Space height={10} />
            <T.CL opacity={1} color={'rgb(0, 0, 0)'}>
              {getInnerContent()}
            </T.CL>
          </S.InnerContainer>
        </S.ScrollView>
      )}
      <S.SubContainer style={SS.shadow}>
        <Button onPress={onRsvp}>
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
  function onScroll(evt) {

  }

  /**
   *
   *
   *
   */
  async function getGetInfo() {

    const { id } = props.route.params.sys;
    const PATH_URL = config.BASE_PATH + '/api/content?event=' + id;
    const opts = { headers: { JWT: auth.info.JWT } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setInfo(data);
  }

  /**
   *
   *
   *
   */
  function getParseTime() {

    if (!info) return;
    const start = dayjs(info.event.startTime).format('ddd D MMM, YYYY | hh:mm');
    const end = dayjs(info.event.endTime).format('hh:mmA');
    return start + ' - ' + end;
  }

  /**
   *
   *
   *
   */
  function getInnerContent() {

    const blocks = info.event.description?.json?.content;
    return blocks?.reduce(byParagraph, []);

    /**
     *
     *
     */
    function byParagraph(acc, elm, idx) {
      const curr = elm.content?.reduce(byText, '');
      acc.push(<T.CL opacity={1} color={'rgb(0, 0, 0)'} key={idx}>{curr}</T.CL>);
      return acc;
    }

    /**
     *
     *
     */
    function byText(acc, elm) {
      return acc + elm.value;
    }
  }

  /**
   *
   *
   *
   */
  async function onRsvp() {
    console.log('onRsvp');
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

S.ScrollView = styled.ScrollView`
  margin-bottom: 50px;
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
  height: ${() => DeviceInfo.hasNotch() ? 100 : 80}px;
  background: ${p => p.theme.bg.primo};
  shadow-color: rgb(242, 231, 223);
`;
