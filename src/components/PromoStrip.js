import React from "react";
import styled from 'styled-components';
import axios from "axios";
import * as Recoil from 'recoil';
import { Linking } from 'react-native';
import * as Nav from '@react-navigation/native';
import config from '../../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs';

import * as A from '../atoms';
import * as U from './Utils'
import * as c from '../constants'
import * as f from '../utils/firebase';
import * as T from './Typography';
import * as I from './Icons';

export default function PromoStrip(props) {

  const nav = Nav.useNavigation();

  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);


  const [ isClosed, setIsClosed ] = React.useState(false);
  const [ strip, setStrip ] = React.useState();
  React.useEffect(() => { getStrip(); }, []);


  if (!strip || isClosed || userState.isPaid) return null;

  return (
    <React.Fragment>
      <S.BannerContainer>
        <T.CS>{strip.copy} <T.Link onPress={onPressNavigate}>{strip.linkText}</T.Link></T.CS>
        <U.Space width='5' />
        <I.Close size='10' onPress={() => setIsClosed(true)}/>
      </S.BannerContainer>
    </React.Fragment>
  );


  function onPressNavigate() {

    if (strip.iosLink?.length === 0 || !strip.iosLink) {

      Linking.openURL(strip.linkUrl);
    } else {

      const stackNav = strip?.iosLink[0];
      const pageNav = strip?.iosLink[1];

      nav.navigate(stackNav, { screen: pageNav });
    }
  }


  async function getStrip() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_PROMO_STRIP);
    const parsedCache = JSON.parse(maybeCache);
    const today = dayjs().format('YY-MM-DD');

    if (parsedCache && parsedCache?.cachedDate === today) {
      return setStrip(parsedCache);
    }

    if (props.strip) return setStrip(props.strip);

    try {
      const token = await f.getAccessToken();
      const headers = { authorization: `Bearer ${token}`};
      const body = {};
      const { data } = await axios.post(`${config.BASE_PATH}/api/contentful.get-promo-strip`, body, { headers });
      data.cachedDate = today;
      setStrip(data);

      const writeCache = JSON.stringify(data);
      await AsyncStorage.setItem(c.CACHE_PROMO_STRIP, writeCache);
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}


const S = {};

S.BannerContainer = styled.View`
  position: relative;
  background: ${p => p.theme.colours.plusLime};
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 6px 20px;
`;