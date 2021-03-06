import React from 'react';
import styled from 'styled-components/native';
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
  console.log(`RichText:props`, props);
  const state = React.useMemo(getEditorState, []);
  if (!props.editorContent) return getVersionPrev();

  return (
    <S.Container>
      {state.blocks.map(getBlock)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getVersionPrev() {

    return (
      <S.Container>
        <T.CMX color={'rgb(0, 0, 0)'}>
          {props[props.verb]}
        </T.CMX>
      </S.Container>
    );
  }

  /**
   *
   *
   *
   */
  function getEditorState() {

    if (!props.editorContent) return;
    const content = D.convertFromRaw(props.editorContent);
    const rawBlocks = content.getBlockMap();
    const blocks = utils.mapObjectAsArray(rawBlocks.toJS());
    return { content, blocks };
  }

  /**
   *
   *
   *
   */
  function getBlock(block) {
    // console.log(`block`, block);
    const hasEntity = block.characterList.some(elm => !!elm.entity);
    if (hasEntity) return getMaybeEntities(block.key);

    return (
      <T.CMX key={block.key} color={'rgb(0, 0, 0)'}>
        {block.text}
      </T.CMX>
    );
  }

  /**
   *
   *
   *
   */
  function getMaybeEntities(currKey) {

    const block = props.editorContent.blocks.find(elm => elm.key === currKey);
    const chars = block.text.split('');
    const store = { stack: block.entityRanges, arr: [] };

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
        console.log('error', error);
        console.log(`currKey`, currKey, block, block.entityRanges);
        return acc;
      }
    }, store);

    /**
     *
     *
     *
     */
    return (
      <S.InlineContainer key={props.id + currKey}>
        {entities.arr.map(toEntity)}
      </S.InlineContainer>
    );

    /**
     *
     *
     *
     */
    function toEntity(elm, idx) {

      const myKey = props.id + currKey + idx;
      if (elm.type === 'plain') return <T.CMX key={myKey} color={'rgb(0, 0, 0)'}>{elm.text}</T.CMX>
      if (elm.type === 'mention') return <T.CMX key={myKey} color={'rgb(0, 0, 220)'}>{elm.text}</T.CMX>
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

S.Container = styled.View`
  flex: 1;
  padding: 5px 15px;
  background: rgb(255, 255, 255);
`;

S.InlineContainer = styled.View`
  flex: 1;
  flex-direction: row;
  flex-wrap: wrap;
`;
