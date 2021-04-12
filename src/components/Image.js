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
const LIMIT = 350;
const NOTCH = DeviceInfo.hasNotch();

/**
 *
 *
 *
 */
export default function Image(props) {

  const [ size, setSize ] = React.useState();
  const [ isOpen, setIsOpen ] = React.useState(false);
  const { width, height } = React.useMemo(getFitSize, [size]);
  const style = { width, height };
  const imgUrl = {uri: props.uri};

  return (
    <React.Fragment>
      <StatusBar animated={true} />
      {isOpen && (
        <S.Modal>
          <S.InnerModal>
            <FastImage
              style={{width: '100%', height: '100%'}}
              source={imgUrl}
              resizeMode={'contain'}
            />
            <S.CloseWrapper onPress={onClose}>
              <I.Cross />
            </S.CloseWrapper>
          </S.InnerModal>
        </S.Modal>
      )}
      <S.Container onPress={onOpen}>
        <FastImage
          style={style}
          source={imgUrl}
          resizeMode={'cover'}
        />
        <S.BlurWrapper tint="dark" intensity={95}>
          <FastImage
            onLoad={onFinish}
            style={style}
            source={imgUrl}
            resizeMode={'contain'}
          />
        </S.BlurWrapper>
      </S.Container>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function onOpen() {

    StatusBar.setHidden(true);
    setIsOpen(true);
  }

  /**
   *
   *
   *
   */
  function onClose() {

    StatusBar.setHidden(false);
    setIsOpen(false);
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
    const winWidth = Dimensions.get('window').width;
    const ratio = winWidth / size.width;
    const maxHeight = Math.min(size.height * ratio, LIMIT);
    return { width: winWidth, height: maxHeight };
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
  position: absolute;
  top: ${NOTCH ? 50 : 10}px;
  left: 10px;
  background: ${p => p.theme.bg.due};
  width: ${NOTCH ? 30 : 25}px;
  height: ${NOTCH ? 30 : 25}px;
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;
