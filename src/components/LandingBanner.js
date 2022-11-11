import React from "react";
import styled from 'styled-components';
import axios from "axios";
import { Image, Linking } from 'react-native'
import * as Nav from '@react-navigation/native';
import config from '../../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs'

import * as c from '../constants'
import * as f from '../utils/firebase';
import * as T from './Typography'
import * as U from './Utils';
import Button from "./Button";
import Loading from "./Loading";

export default function LandingBanner(props) {

  const nav = Nav.useNavigation();
  const page = props.page;

  const [banner, setBanner] = React.useState();
  React.useEffect(() => { getBanner(); }, []);

  if (!banner) return <Loading/>;

  return (
    <React.Fragment>
      <S.BannerContainer>
        {banner.image && <BannerImage/>}
        <S.ContentContainer>
          <TextContent />
          <Button onPress={onPressNavigate}>
            {banner.buttonText}
          </Button>
        </S.ContentContainer>
      </S.BannerContainer>
    </React.Fragment>
  );

  function BannerImage() {

    const style = { width: '100%', height: 200, };

    return (
        <Image style={style} source={{uri: banner.image.url,}} />
    );
  }

  function TextContent() {

    if (banner.image) return (
      <S.TextWrap>
        {banner.description && <><T.H4>{banner.description}</T.H4><U.Space height={5}/></>}
        <U.Space height={5} />
        <T.H2Rox>{banner.title}</T.H2Rox>
        <U.Space height={10} />
        <T.CM>{banner.copy}</T.CM>
        <U.Space height={20} />
      </S.TextWrap>
    );
  }

  function onPressNavigate() {

    if (banner.iosLink?.length === 0 || !banner.iosLink) {

      Linking.openURL(banner.buttonUrl);
    } else {

      const stackNav = banner?.iosLink[0];
      const pageNav = banner?.iosLink[1];

      nav.navigate(stackNav, { screen: pageNav });
    }
  }


  async function getBanner() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_LANDING_BANNER);
    const parsedCache = JSON.parse(maybeCache);
    const today = dayjs().format('YY-MM-DD');

    if (parsedCache && parsedCache?.cachedDate === today) {
      return setBanner(parsedCache);
    }

    if (props.banner) return setBanner(props.banner);

    try {
      const token = await f.getAccessToken();
      const headers = { authorization: `Bearer ${token}`};
      const body = { route: page };
      const { data } = await axios.post(`${config.BASE_PATH}/api/contentful.get-landing-banner`, body, { headers });
      data.cachedDate = today;
      setBanner(data);

      const writeCache = JSON.stringify(data);
      await AsyncStorage.setItem(c.CACHE_LANDING_BANNER, writeCache);
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}

const S = {};

S.BannerContainer = styled.View`
  position: relative;
  background: ${p => p.theme.bg.base};
  display: flex;
  flex-direction: column;
  margin: 10px 0 5px 0;
  padding: 0 0 20px 0;
`;

S.ContentContainer = styled.View`
  display: flex;
  flex-direction: column;
  padding: 0 20px;
`;

S.TextWrap = styled.View`
  padding: 20px 5px 0 5px;
`