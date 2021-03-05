import React from 'react';
import { Dimensions } from 'react-native';
import styled from 'styled-components/native';
import FastImage from 'react-native-fast-image';


/**
 *
 *
 *
 */
export default function Image(props) {

  const [ size, setSize ] = React.useState();
  const { width, height } = React.useMemo(getFitSize, [size]);

  return (
    <FastImage
      onLoad={onFinish}
      style={{width, height}}
      source={{uri: props.uri}}
    />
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
    return { width: winWidth, height: size.height * ratio };
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Image = styled.Image`
  width: 100%;
  height: 250px;
`;
