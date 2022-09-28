import React from 'react';
import styled from 'styled-components/native';
import analytics from '@react-native-firebase/analytics';

import * as U from './Utils';
import * as T from './Typography';
import * as I from  './Icons';
import * as theme from '../components/Theme';
import ImageInitials from './ImageInitials';
import CreatePost from './CreatePost';



export default function WhatsYourMind(props) {

  const [ isOpen, setIsOpen ] = React.useState();

  return (
    <S.Container onPress={onOpenPost}>
      {isOpen && (
        <CreatePost
          postingTo={props.postingTo}
          onClose={() => setIsOpen(false)}
          toFeed={props.toFeed}
        />
      )}
      <ImageInitials size={'mid'} isMe />
      <U.Space width={10} />
      <T.CL opacity={0.5}>What's on your mind?</T.CL>
      <S.IconWrapper>
        <I.Plus color={theme.colours.turquoise}/>
      </S.IconWrapper>
    </S.Container>
  );


  async function onOpenPost() {

    await analytics().logEvent('Engagement', {
      action: 'Create New Post',
      label: 'Writing post in ' + props.postingTo,
    });

    setIsOpen(true);
  }
}



const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 60px;
  width: 100%;
  padding: 10px 10px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  margin: 10px 0px;
  border-top-width: 0.5px;
  border-bottom-width: 0.5px;
`;

S.IconWrapper = styled.View`
  margin-left: auto;
`;
