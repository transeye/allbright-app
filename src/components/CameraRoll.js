import React from 'react';
import styled from 'styled-components/native';
import { Dimensions, Image } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import DeviceInfo from 'react-native-device-info';
import * as Haptic from 'expo-haptics';

import * as U from './Utils';
import * as T from './Typography';
import Button from './Button';
import * as I from './Icons';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *  CameraRoll
 *
 *
 *  Resources:
 *  - https://docs.expo.io/versions/latest/sdk/media-library
 *  - https://github.com/expo/expo/tree/sdk-40/packages/expo-haptics
 */
export default function CameraRoll(props) {

  const [ store, setStore ] = React.useState([]);
  const [ photos, setPhotos ] = React.useState();
  const [ hasPermission, setHasPermission ] = React.useState();
  React.useEffect(() => { onMountUpdate(); }, [hasPermission]);

  return (
    <S.Container animationType={'slide'}>
      <S.InnerContainer>
        <S.Header>
          <U.ThreeColumns>
            <S.CloseWrapper onPress={() => props.onClose()}>
              <I.Cross width={30} height={30} />
            </S.CloseWrapper>
            <T.H3>Camera roll</T.H3>
            <TT.H3 onPress={() => props.onDone(store)}>
              Done
            </TT.H3>
          </U.ThreeColumns>
        </S.Header>
        {hasPermission ? (
          <S.ScrollView>
            {photos?.map(getPreview)}
          </S.ScrollView>
        ) : <Permission />}
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onMountUpdate() {

    if (hasPermission === false) return;
    const perm = await MediaLibrary.getPermissionsAsync();
    if (!perm.granted) return setHasPermission(false);

    const opts = {first: 20, mediaType: ['photo']};
    const list = await MediaLibrary.getAssetsAsync(opts);
    // console.log(`list.assets`, list.assets);
    // const imgs = list.assets.filter(elm => !elm.filename.includes('HEIC'));
    setPhotos(list.assets);
  }

  /**
   *
   *
   *
   */
  function getPreview(elm, idx) {

    const isLast = (idx + 1) !== 0 && ((idx + 1) % 3) === 0;
    const style = {height: 150};
    const winWidth = Dimensions.get('window').width;
    const currWidth = winWidth - 6;
    style.width = (currWidth / 3);
    const isSelect = store.includes(elm.id);
    const subProps = {key: elm.id, style, isLast, onPress, isSelect};

    return (
      <S.PreviewTouch {...subProps}>
        <Image style={style} source={{uri: elm.uri}} />
        {isSelect && <S.PreviewInner />}
        {isSelect && (
          <S.PreviewTick isSelect={isSelect}>
            <I.Tick color={'rgb(255, 255, 255)'} />
          </S.PreviewTick>
        )}
      </S.PreviewTouch>
    );

    /**
     *
     *
     *
     */
    function onPress() {

      setStore(prev => {
        Haptic.impactAsync('light');
        if (props.isSingle) return elm.id === prev ? [] : elm.id;
        if (!prev.includes(elm.id)) return prev.concat(elm.id);
        return prev.filter(sub => sub !== elm.id);
      });
    }
  }

  /**
   *
   *
   *
   */
  function Permission() {

    return (
      <SS.Permission>
        <Button onPress={onPress} style={{width: 150, height: 40}}>
          Access Library
        </Button>
      </SS.Permission>
    );

    /**
     *
     *
     *
     */
    async function onPress() {

      const res = await MediaLibrary.requestPermissionsAsync();
      if (res.granted) return setHasPermission(true);
      // TODO
    }
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.Modal`
  flex: 1;
`;

S.InnerContainer = styled.View`
  flex: 1;
  background: ${p => p.theme.bg.zero};
`;

S.Header = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  width: 100%;
  height: ${NOTCH ? 100 : 70}px;
  padding: 0px 10px;
  padding-bottom: 5px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
`;

S.CloseWrapper = styled.TouchableOpacity`
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  }]
}))`

`;

S.PreviewTouch = styled.TouchableOpacity`
  margin-right: ${props => props.isLast ? 0 : 3}px;
  margin-bottom: 3px;
  position: relative;
`;

S.PreviewInner = styled.View`
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
  border-width: 4px;
  border-color: rgb(250, 125, 0);
  background: rgba(200, 200, 200, .8);
`;

S.PreviewTick = styled.View`
  position: absolute;
  top: 10px;
  right: 10px;
  width: 25px;
  height: 25px;
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  border-width: 3px;
  border-color: rgb(220, 220, 220);
  ${props => props.isSelect && `
    border-width: 0px;
    background: rgb(250, 125, 0);
  `}
`;

/**
 *
 *
 *
 */
const TT = {};

TT.H3 = styled(T.H3)`
  color: rgb(250, 125, 0);
`;


/**
 *
 *
 *
 */
const SS = {};

SS.Permission = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;

  height: 150px;
  border-radius: 4px;
  width: 100%;
`;
