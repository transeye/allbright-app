import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import advancedFormat from 'dayjs/plugin/advancedFormat';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);


export default function EventCard(elm) {

  const nav = Navi.useNavigation();
  const subProps = { key: elm.id, onPress: () => {
    nav.push('Event', elm);
    onEventPress(elm);
  }};
  const isFull = elm.ticketCapacity <= getAttendeesNumber();

  return (
    <S.Container {...subProps}>
      <S.ImageContainer>
          {!!elm.recordedEventVideoUrl && (
            <S.IconWrapper>
              <I.Play size={60} />
            </S.IconWrapper>
          )}
        <FastImage style={SS.img} source={{uri: elm.cardImage}} />
      </S.ImageContainer>
      <S.InfoContainer>
        <T.CM colour={p => p.theme.isDark ? p.theme.colours.turquoise : p.theme.colours.teal}>
          {dayjs.unix(+elm.startTime).format('ddd D MMM | h:mmA z')}
        </T.CM>
        <U.Space height={5} />
        <T.CM weight={'bold'} numberOfLines={3}>
          {elm.title}
        </T.CM>
        <S.SubInfo>
          <I.Location />
          <T.CS>
            {elm.location}
          </T.CS>
          {/*
          <T.CS opacity={1} style={{marginLeft: 'auto'}}>
            {elm.attendees.length} going
          </T.CS>
          */}
        </S.SubInfo>
        {isFull && (
          <S.TopRight>
            <T.CXS colour={'white'}>SOLD OUT</T.CXS>
          </S.TopRight>
        )}
        {elm.showLock && (
          <S.BottomRight>
            <I.Lock />
          </S.BottomRight>
        )}
      </S.InfoContainer>
    </S.Container>
  );


  function getAttendeesNumber() {

    const toTotal = (a, e) => a + 1 + (+e.guests || 0);
    return elm?.attendees?.reduce(toTotal, 0);
  }

  async function onEventPress(el){
    await analytics().logEvent('Events', {
      action: 'Click Content ',
      label: el.title,
    });
  }
}



const SS = StyleSheet.create({
  img: { width: 140, height: 140 },
});



const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: stretch;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.ImageContainer = styled.View`
  position: relative;
`;

S.IconWrapper = styled.View`
  z-index: 1;
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.2);
  box-shadow: 10px 5px 5px rgba(0, 0, 0, 0.2);
`;

S.InfoContainer = styled.View`
  position: relative;
  width: 100%;
  margin-left: 10px;
  padding-right: 10px;
  padding-top: 10px;
  flex-grow: 1;
  flex-shrink: 1;
`;

S.SubInfo = styled.View`
  margin-top: auto;
  margin-bottom: 10px;
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.TopRight = styled.View`
  position: absolute;
  padding: 0px 5px;
  height: 20px;
  background: rgb(250, 125, 0);
  top: 0; right: 0;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  z-index: 1;

`;

S.BottomRight = styled.View`
  position: absolute;
  bottom: 0; right: 0;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px;
`;
