import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';

import config from '../../config';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
export default function EditArticle(props) {

  const params = props.route.params;
  const [ data, setData ] = React.useState(params);
  React.useEffect(() => { getData(); }, []);

  return (
    <S.Container>
      <BasicHeader {...props} name={u.trimStr(data.title, 25)} />
      <S.ScrollView>
        <FastImage style={SS.main} source={{uri: params.img}} />
        <S.InnerContainer>
          <T.C opacity={0.7}>
            {params.pillar?.toUpperCase()}
          </T.C>
          <U.Space height={10} />
          <T.H3 textAlign={'center'}>
            {params.title}
          </T.H3>
          <U.Space height={10} />
          <T.C opacity={0.7}>
            Words by {params?.author?.toUpperCase()}
          </T.C>
        </S.InnerContainer>
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getData() {


  }
}

/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  main: { width: Dimensions.get('window').width, height: 300 },
  img: { width: 150, height: 150, borderRadius: 5 },
});


/**
 *
 *
 *
 */
const S = {};


S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({

}))`

`;

S.InnerContainer = styled.View`
  margin-top: 20px;
  padding: 0px 15px;
  display: flex;
  justify-content: center;
  align-items: center;
`;
