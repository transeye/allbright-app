import React from 'react';
import styled from 'styled-components/native';
import { Text } from 'react-native';
import * as u from '../utils';
import * as T from './Typography';

/**
 *
 *
 *
 */
export default function MoreText(props) {

  const currRef = React.useRef();
  const [ isMeasure, setIsMeasure ] = React.useState(false);
  const [ isShowMore, setIsShowMore ] = React.useState(false);
  const [ isShowText, setIsShowText ] = React.useState(false);
  React.useEffect(() => { onMaybeShowMore(); }, []);

  return (
    <React.Fragment>
      <S.InlineContainer ref={currRef} numberOfLines={getMaybeNumber()}>
        {props.children}
      </S.InlineContainer>
      {getMaybeMore()}
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  async function onMaybeShowMore() {

    await u.onNextFrame();
    const maxHeight = await onMeasureHeight();
    setIsMeasure(true); await u.onNextFrame();

    const currHeight = await onMeasureHeight();
    if (maxHeight > currHeight) return setIsShowMore(true);
  }

  /**
   *
   *
   *
   */
  function getMaybeMore() {

    if (isShowText) return null;
    if (!props.numberOfLines) return null;
    if (!isShowMore) return null;
    const onPress = () => setIsShowText(true);

    return (
      <S.TouchContainer onPress={onPress}>
        <T.CMB>Show more</T.CMB>
      </S.TouchContainer>
    );
  }

  /**
   *
   *
   *
   */
  async function onMeasureHeight() {

    return new Promise(ok => {
      currRef?.current?.measure((x, y, w, h) => ok(h))
    });
  }

  /**
   *
   *
   *
   */
  function getMaybeNumber() {

    if (!isMeasure) return 0;
    if (isShowText) return 0;
    return props.numberOfLines;
  }
}


/**
 *
 *
 *
 */
const S = {};

S.InlineContainer = styled.Text`
  padding: 5px 15px;
`;

S.TouchContainer = styled.TouchableOpacity`
  padding: 0px 15px;
`;
