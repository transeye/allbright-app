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
  // console.log(`RichText:props`, props);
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
    // if (hasEntity) return <T.CM />;
    return (
      <T.CMX key={block.key} color={'rgb(0, 0, 0)'}>
        {block.text}
      </T.CMX>
    );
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
  padding: 5px 15px;
`;
