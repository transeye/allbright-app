import React from "react";
import styled from 'styled-components';
import axios from "axios";
import { Image, Linking } from 'react-native'
import * as Nav from '@react-navigation/native';
import config from '../../config';

import * as f from '../utils/firebase';
import * as T from './Typography'
import * as U from './Utils';
import * as I from './Icons'
import Button from "./Button";

export default function PromoBanner(props) {

  const nav = Nav.useNavigation();
  const page = props.page;
  const [ isVisible, setIsVisible ] = React.useState(true);

  const [banner, setBanner] = React.useState();
  React.useEffect(() => { getBanner(); }, []);

  if (!banner) return null;

  if (!isVisible) return null;

  return (
    <React.Fragment>
      <S.BannerContainer>
        <S.CloseButton onPress={() => setIsVisible(false)}>
          <I.Cross/>
        </S.CloseButton>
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
        {banner.description && <><T.H5>{banner.description}</T.H5><U.Space height={5}/></>}
        <U.Space height={5} />
        <T.H2Rox>{banner.title}</T.H2Rox>
        <U.Space height={10} />
        <T.CL weight={'bold'} opacity={1}>{banner.copy}</T.CL>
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

    if (props.banner) return setBanner(props.banner);

    const token = await f.getAccessToken();
    const headers = { authorization: `Bearer ${token}`};
    const body = { route: page };
    const { data } = await axios.post(`${config.BASE_PATH}/api/contentful.get-banner-by-page`, body, { headers });
    setBanner(data);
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

S.CloseButton = styled(Button)`
  position: absolute;
  z-index: 2;
  width: 45px;
  height: 45px;
  right: 10px;
  top: 10px;
  background: ${p => p.theme.bg.base};
  opacity: 0.6;
`