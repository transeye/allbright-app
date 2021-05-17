import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';


/**
 *
 *
 *
 */
export default function EventCard(elm) {

  const nav = Navi.useNavigation();
  const subProps = { key: elm.id, onPress: () => nav.push('Event', elm) };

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
        <T.C color={'rgb(6, 189, 182)'}>
          {dayjs.unix(+elm.startTime).format('ddd D MMM | h:mmA')} GMT
        </T.C>
        <U.Space height={5} />
        <T.CMB numberOfLines={3}>
          {elm.title}
        </T.CMB>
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
      </S.InfoContainer>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: { width: 140, height: 140 }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: stretch;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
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
