import React from 'react';
import styled from 'styled-components/native';
import * as R from 'ramda';
import RN from 'react-native';
import { useNavigation, getStateFromPath } from '@react-navigation/native';

import * as T from './Typography';
import MoreText from './MoreText';
import { linkingConfig } from '../views/_index';



export default function RichText(props) {

  const nav = useNavigation();
  if (!props.editorContent) {return getVersionPrev();}

  return (
    <MoreText numberOfLines={5}>
      {props.editorContent.blocks.map(getBlock)}
    </MoreText>
  );


  function getVersionPrev() {

    return (
      <MoreText numberOfLines={5}>
        <T.CMX>{props[props.verb]}</T.CMX>
      </MoreText>
    );
  }


  function getBlock(block) {

    const hasEntity = !R.isEmpty(block.entityRanges);
    if (hasEntity) {return getMaybeEntities(block);}

    return (
      <T.CMX key={block.key}>
        {block.text}
        {'\n'}
      </T.CMX>
    );
  }


  function getMaybeEntities(block) {
    const currKey = block.key;
    const chars = block.text.split('');
    const store = { stack: [...block.entityRanges], arr: [] };


    const entities = chars.reduce((acc, char, idx) => {

      try {
        const { offset, length, key } = R.head(acc.stack);
        const currEnd = offset + length;
        const arrIdx = acc.arr.length - 1;
        const isEmpty = (arrIdx === -1);

        if (idx < offset && isEmpty) { acc.arr.push({type: 'plain', text: char}); return acc; }
        if (idx < offset) { acc.arr[arrIdx].text += char; return acc; }
        if (idx === offset) { acc.arr.push({type: 'link', text: char, data: props.editorContent.entityMap[key].data }); return acc; }
        if ((acc.arr[acc.arr.length - 1].text.codePointAt(0) > 127 && char.codePointAt(0) > 127) || idx > offset && idx < currEnd) {
          acc.arr[arrIdx].text += char; return acc;
        }
        if (idx === currEnd) { acc.stack.shift(); acc.arr.push({type: 'plain', text: char}); return acc; }

        return acc;
      } catch (error) {
        return acc;
      }
    }, store);


    const innerText = entities.arr.map(toEntity);

    return (
      <React.Fragment key={props.id + currKey}>
        {innerText}
        {'\n'}
      </React.Fragment>
    );


    function toEntity(elm, idx) {

      const myKey = props.id + '_' + currKey + '_' + idx;
      if (elm.type === 'plain') {return <T.CMX key={myKey} colour={p => p.theme.txt.primo}>{elm.text}</T.CMX>;}
      if (elm.type === 'link') {return <T.CMX key={myKey} onPress={onPress} style={{color: 'rgb(46, 137, 255)'}}>{elm.text}</T.CMX>;}

      function onPress() {
        if (elm.data.url.includes('www.allbrightcollective.com')) {
          const path = elm.data.url.split('allbrightcollective.com');
          const routeState = getStateFromPath(path[1].replace(/^\/en-(au|gb|us)/, ''), linkingConfig);
          if (routeState) {
            const route = routeState.routes[0];
            return nav.navigate(route.name, route.params);
          }
        }
        return RN.Linking.openURL(elm.data.url);
      }

      // For use when implementing tagging of users in posts.
      // Need to differentiate between mentions and actual links, as behaviour is different
      // function onMentionPress() {
      //   nav.navigate('Profile', elm.data);
      // }
    }
  }
}



const S = {};

S.InlineContainer = styled.Text`
  padding: 5px 15px;
`;

S.ShowMore = styled.Text``;

