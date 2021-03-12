import React from 'react';
import styled from 'styled-components/native';
import { Dimensions, Image } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as Haptic from 'expo-haptics';

import * as U from './Utils';
import * as T from './Typography';
import Button from './Button';
import * as Icons from './Icons';


/**
 *  CameraRoll
 *
 *
 *  Resources:
 *  - https://github.com/expo/expo/tree/sdk-40/packages/expo-haptics
 */
export default function CameraRoll(props) {

  const [ store, setStore ] = React.useState([]);
  const [ photos, setPhotos ] = React.useState();
  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <S.Container animationType={'slide'}>
      <S.Header>
        <U.ThreeColumns>
          <S.CloseWrapper onPress={() => props.onClose()}>
            <Icons.Close />
          </S.CloseWrapper>
          <T.H3>Camera roll</T.H3>
          <TT.H3 onPress={onPressDone}>Done</TT.H3>
        </U.ThreeColumns>
      </S.Header>
      <S.ScrollView>
        {photos?.map(getPreview)}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onMountUpdate() {

    const opts = {first: 50, mediaType: ['photo']};
    const list = await MediaLibrary.getAssetsAsync(opts);
    setPhotos(list.assets);
  }

  /**
   *
   *
   *
   */
  function onPressDone() {}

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
        <S.PreviewTick isSelect={isSelect} />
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
        if (prev.includes(elm.id)) return prev.filter(sub => sub !== elm.id);
        return prev.concat(elm.id);
      });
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

S.Header = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  width: 100%;
  height: 100px;
  padding: 0px 15px;
  padding-bottom: 5px;
  border-bottom-width: 0.5px;
  border-color: rgb(242, 231, 223);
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
  background: rgba(200, 200, 200, .4);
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
