import React from 'react';
import styled from 'styled-components/native';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';

import * as T from './Typography';
import * as Icons from './Icons';
import ImageInitials from './ImageInitials';

/**
 *  Header
 *
 *
 *  Resources:
 *  - https://reactnavigation.org/docs/headers
 *  - https://reactnavigation.org/docs/screen-options
 *  - https://reactnavigation.org/docs/screen
 */
export default function Header(props) {
  // console.log(`Header:props`, props);
  const { myTabName, navigation } = props;

  return (
    <S.Container>
      <S.InnerContainer>
        {getCurrentName()}
        <S.MenuContainer>
          <S.IconWrapper onPress={() => navigation.push('Messages')}>
            <Icons.Inbox />
          </S.IconWrapper>
          <S.IconWrapper onPress={() => navigation.push('Notifications')}>
            <Icons.Bell />
          </S.IconWrapper>
          <ImageInitials size="mid" onPress={() => navigation.push('Settings')} />
        </S.MenuContainer>
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getCurrentName() {

    if (myTabName === 'Connect') return <T.H3>Connect</T.H3>;
    if (myTabName === 'Academy') return <T.H3>Academy</T.H3>;
    if (myTabName === 'Events') return <T.H3>Events</T.H3>;
    if (myTabName === 'Edit') return <Icons.EditLogo />
    return <Icons.Logo width={136} />;
  }
}


/**
 *
 *
 *  Resources:
 *  - https://reactnavigation.org/docs/screen-options-resolution
 */
export function getHeader(opts) {
  // console.log(`getHeader:opts`, opts);
  const name = getFocusedRouteNameFromRoute(opts.route) ?? 'Home';
  return {header: (props) => <Header myTabName={name} {...props} />};
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  padding-top: 50px;
  padding-bottom: 16px;
  width: 100%;
  background: rgb(255, 255, 255);
  /* background: rgb(250, 125, 0); */
  border-color: rgb(242, 231, 223);
  border-bottom-width: 1px;
`;

S.InnerContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 0px 16px;
`;

S.MenuContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.IconWrapper = styled.TouchableOpacity`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: rgb(243, 233, 226);
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-right: 10px;
`;
