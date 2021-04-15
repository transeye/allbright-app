import React from 'react';
import styled from 'styled-components/native';
import { useNavigation } from '@react-navigation/native';
import * as R from 'ramda';
import * as D from 'draft-js';

import * as utils from '../utils';
import * as T from './Typography';


/**
 *
 *
 *
 */
export default function RichText(props) {

  const navigation = useNavigation();
  const [ showMore, setShowMore ] = React.useState(false);
  if (!props.editorContent) return getVersionPrev();

  return (
    <S.InlineContainer>
      {props.editorContent.blocks.map(getBlock)}
    </S.InlineContainer>
  );

  /**
   *
   *
   *
   */
  function getVersionPrev() {

    return (
      <S.InlineContainer onTextLayout={onTextLayout}>
        <T.CMX>{props[props.verb]}</T.CMX>
      </S.InlineContainer>
    );
  }

  /**
   *
   *
   *
   */
  function onTextLayout(evt) {
    // evt.nativeEvent.lines
    // console.log(`evt.nativeEvent`, JSON.stringify(evt.nativeEvent, null, 2));
  }

  /**
   *
   *
   *
   */
  function getBlock(block) {

    const hasEntity = !R.isEmpty(block.entityRanges);
    if (hasEntity) return getMaybeEntities(block);

    return (
      <T.CMX key={block.key}>
        {block.text}
      </T.CMX>
    );
  }

  /**
   *
   *
   *
   */
  function getMaybeEntities(block) {

    const currKey = block.key;
    const chars = block.text.split('');
    const store = { stack: [...block.entityRanges], arr: [] };

    /**
     *
     *
     *
     */
    const entities = chars.reduce((acc, char, idx) => {

      try {
        const { offset, length, key } = R.head(acc.stack);
        const currEnd = (offset + length);
        const arrIdx = acc.arr.length - 1;
        const currType = acc.arr[arrIdx]?.type;
        const isEmpty = (arrIdx === -1);
        const isNotEmpty = !isEmpty;

        if (idx < offset && isEmpty) { acc.arr.push({type: 'plain', text: char}); return acc; }
        if (idx < offset) { acc.arr[arrIdx].text += char; return acc; }
        if (idx === offset) { acc.arr.push({type: 'mention', text: char, data: props.editorContent.entityMap[key].data }); return acc; }
        if (idx > offset && idx < currEnd) { acc.arr[arrIdx].text += char; return acc; }
        if (idx === currEnd) { acc.stack.shift(); acc.arr.push({type: 'plain', text: char}); return acc; }

        return acc;
      } catch(error) {
        // console.log('error', error);
        // console.log(`currKey`, currKey, block, block.entityRanges);
        return acc;
      }
    }, store);

    /**
     *
     *
     *
     */
    const innerText = entities.arr.map(toEntity);

    /**
     *
     *
     *
     */
    return (
      <React.Fragment key={props.id + currKey}>
        {innerText}
      </React.Fragment>
    );

    /**
     *
     *
     *
     */
    function toEntity(elm, idx) {

      const myKey = props.id + '_' + currKey + '_' + idx;
      if (elm.type === 'plain') return <T.CMX key={myKey} color={'rgb(0, 0, 0)'}>{elm.text}</T.CMX>
      if (elm.type === 'mention') return <T.CMX key={myKey} onPress={onPress} style={{color: 'rgb(46, 137, 255)'}}>{elm.text}</T.CMX>

      /**
       *
       *
       *
       */
      function onPress() {
        navigation.push('Profile', elm.data);
      }
    };
  }
}


/**
 *
 *
 *
 */
export function Mention(props) {

  return null;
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
