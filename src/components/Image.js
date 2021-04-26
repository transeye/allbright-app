import React from 'react';
import styled from 'styled-components/native';
import { Dimensions, Modal, StatusBar } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import * as I from './Icons';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const { width: WIDTH } = Dimensions.get('window');
const FULL = {width: '100%', height: '100%'};
const LIMIT = 350;

/**
 *
 *
 *
 */
export default function Image(props) {

  const [ size, setSize ] = React.useState();
  const [ isOpen, setIsOpen ] = React.useState(false);
  const { width, height } = React.useMemo(getFitSize, [size]);
  const resizeMode = props.resizeMode ?? 'contain';
  const isCover = (resizeMode === 'cover');
  const style = [{ width, height }, props.style];
  const imgUrl = {uri: props.uri};

  return (
    <React.Fragment>
      {isOpen && getFullSize()}
      <S.Container onPress={() => setIsOpen(true)}>
        <FastImage style={style} source={imgUrl} resizeMode={'cover'} />
        {isCover || (
          <S.BlurWrapper tint="dark" intensity={95}>
            <FastImage
              onLoad={onFinish}
              style={style}
              resizeMode={resizeMode}
              source={imgUrl}
            />
          </S.BlurWrapper>
        )}
      </S.Container>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function getFullSize() {

    return (
      <S.Modal>
        <StatusBar hidden={isOpen} animated={true} />
        <S.InnerModal>
          <FastImage
            style={FULL}
            source={imgUrl}
            resizeMode={'contain'}
          />
          <S.CloseWrapper onPress={() => setIsOpen(false)}>
            <I.Cross />
          </S.CloseWrapper>
        </S.InnerModal>
      </S.Modal>
    );
  }

  /**
   *
   *
   *
   */
  function onFinish(evt) {

    const { width, height } = evt.nativeEvent;
    setSize({width, height});
  }

  /**
   *
   *
   *
   */
  function getFitSize() {

    if (!size) return {};
    const ratio = WIDTH / size.width;
    const maxHeight = Math.min(size.height * ratio, LIMIT);
    return { width: WIDTH, height: maxHeight };
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  position: relative;
`;

S.BlurWrapper = styled(BlurView)`
  position: absolute;
`;

S.Modal = styled.Modal.attrs(p => ({
  animationType: 'slide'
}))`
  background: rgb(50, 40, 30);
`;

S.InnerModal = styled.View`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: rgb(40, 40, 40);
`;

S.CloseWrapper = styled.TouchableOpacity`
  z-index: 1;
  left: 15px;
  top: ${NOTCH ? 50 : 15}px;
  border-radius: 20px;
  position: absolute;
  background: ${p => p.theme.bg.due};
  width: ${NOTCH ? 35 : 30}px;
  height: ${NOTCH ? 35 : 30}px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;
