import React from "react";
import styled from 'styled-components';
import axios from "axios";
import { Image, Linking } from 'react-native'
import config from '../../config';
import {useRoute} from '@react-navigation/native';

import * as f from '../utils/firebase';
import * as T from './Typography'
import * as U from './Utils';
import * as I from './Icons'
import Button from "./Button";

const paths = {
  'All Courses': 'academy',
  'Edit.Article': 'article',
  'Connect': 'connect',
  'All Events': 'events',
  'Feed': 'feed',
  'Groups' : 'groups'
}

export default function PromoBanner(props) {

  const route = useRoute();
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
          <Button onPress={() => Linking.openURL(banner.buttonUrl)}>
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
        <T.H1C>{banner.title}</T.H1C>
        <U.Space height={10} />
        <T.B4>{banner.copy}</T.B4>
        <U.Space height={20} />
      </S.TextWrap>
    );
  }


  async function getBanner() {

    if (props.banner) return setBanner(props.banner);

    const token = await f.getAccessToken();
    const headers = { authorization: `Bearer ${token}`};
    const body = {route: paths[route.name]};
    const { data } = await axios.post(`${config.BASE_PATH}/api/contentful.get-banner-by-page`, body, { headers });
    setBanner(data);
  }
}

const S = {};

S.BannerContainer = styled.View`
  position: relative;
  background: ${p => p.theme.bg.zero};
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
  background: ${p => p.theme.bg.zero};
  opacity: 0.6;
`