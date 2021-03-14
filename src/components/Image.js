import React from 'react';
import styled from 'styled-components/native';
import { Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';


/**
 *
 *
 *
 */
const LIMIT = 350;

/**
 *
 *
 *
 */
export default function Image(props) {

  const [ size, setSize ] = React.useState();
  const { width, height } = React.useMemo(getFitSize, [size]);
  const style = { width, height };
  const imgUrl = {uri: props.uri};

  return (
    <S.Container>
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
  );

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

S.Container = styled.View`
  position: relative;

`;

S.BlurWrapper = styled(BlurView)`
  position: absolute;
`;
