import React from 'react';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import * as U from './Utils';
import * as T from './Typography';
import ImageInitials from './ImageInitials';
import ConnectButton from './ConnectButton';

export default function Sister(props) {

  const nav = Navi.useNavigation();

  return (
    <S.Container onPress={() => {
      nav.navigate('Profile', props);
      onMemberPress();
    }}>
      <ImageInitials size={'pxl'} {...props} />
      <U.Space height={10} />
      <T.H5 numberOfLines={1} textAlign={'center'}>
        {props.displayName ?? props.name}
      </T.H5>
      <T.CM numberOfLines={3} opacity={0.7} textAlign={'center'}>
        {getSomeJob()}
      </T.CM>
      <U.Space height={25} />
      <S.ConnectButton id={props.id} isShort />
    </S.Container>
  );


  function getSomeJob() {

    const ini = (props?.jobTitle || props?.jobLevel)?.trim();
    const end = (props?.jobIndustry || props?.jobCompany)?.trim();
    const jobDisplay = (ini || end ? [ini, end].join(' · ') : '');
    return jobDisplay;
  }

  async function onMemberPress(){
    await analytics().logEvent('Connect', {
      action: 'View Sister Profile',
    });
  }
}


const S = {};

S.Container = styled.TouchableOpacity`
  width: 200px;
  height: 300px;
  padding: 20px 10px 15px 10px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-right: 10px;
  border-radius: 5px;
  border-width: 0.5px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.ConnectButton = styled(ConnectButton)`
  margin-top: auto;
`;
