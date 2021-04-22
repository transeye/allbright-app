import React from 'react';
import styled from 'styled-components/native';
import { getFocusedRouteNameFromRoute, useNavigation } from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';

import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import ImageInitials from './ImageInitials';
import * as Badge from './Badge';


/**
 *  Header
 *
 *
 *
 *  Resources:
 *  - https://reactnavigation.org/docs/headers
 *  - https://reactnavigation.org/docs/screen-options
 *  - https://reactnavigation.org/docs/screen
 */
export default function Header(props) {

  const { myTabName, navigation } = props;

  return (
    <S.Container>
      <S.InnerContainer>
        {getCurrentName()}
        <S.MenuContainer>
          <Badge.Messages>
            <S.IconWrapper onPress={() => navigation.push('Messages')}>
              <I.Inbox width={25} height={25} />
            </S.IconWrapper>
          </Badge.Messages>
          <Badge.Notifications>
            <S.IconWrapper onPress={() => navigation.push('Notifications')}>
              <I.Bell width={25} height={25} />
            </S.IconWrapper>
          </Badge.Notifications>
          <U.Space width={10} />
          <ImageInitials
            size={'big'}
            onPress={() => navigation.push('Settings')}
            isMe={true}
          />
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

    if (myTabName === 'Connect') return <T.H2>Connect</T.H2>;
    if (myTabName === 'Academy') return <T.H2>Academy</T.H2>;
    if (myTabName === 'Events') return <T.H2>Events</T.H2>;
    if (myTabName === 'Edit') return <I.EditLogo />
    return <I.Logo width={136} />;
  }
}


/**
 *  BasicHeader
 *
 *
 *
 */
export function BasicHeader(props) {

  const name = props.name ?? props?.scene?.route?.name;
  const navigation = useNavigation();
  const goBack = props.navigation?.goBack ?? navigation.goBack;

  return (
    <S.Container {...props}>
      <S.BasicContainer>
        <S.Absolute left>
          <S.BackWrapper onPress={goBack}>
            <I.ShortArrow />
          </S.BackWrapper>
        </S.Absolute>
        <T.H3>
          {name}
        </T.H3>
        {props.children}
      </S.BasicContainer>
    </S.Container>
  );
}


/**
 *  getHeader()
 *
 *
 *  Resources:
 *  - https://reactnavigation.org/docs/screen-options-resolution
 */
export function getHeader(opts) {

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
  padding-top: ${p => DeviceInfo.hasNotch() ? 55 : 25}px;
  padding-bottom: 10px;
  width: 100%;
  z-index: 1;
  background: ${p => p.bg ?? p.theme.bg.primo};
  ${props => props.noBorder || `
    border-color: ${props.bg ?? props.theme.bg.due};
    border-bottom-width: 0.5px;
  `}
`;

S.InnerContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 0px 16px;
`;

S.BasicContainer = styled.View`
  height: 30px;
  position: relative;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.Absolute = styled.View`
  position: absolute;
  ${p => p.left && `left: 0px;`}
  ${p => p.right && `right: 0px;`}
`;

S.MenuContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.IconWrapper = styled.TouchableOpacity`
  width: 38px;
  height: 38px;
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: ${props => props.side ?? 'center'};
  align-items: center;
  margin-left: 10px;
  background: ${p => p.theme.bg.due};
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  height: 45px;
  background: transparent;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  margin-left: 8px;
`;

S.IconBasic = styled.TouchableOpacity`
  width: 38px;
  height: 38px;
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  margin-right: 15px;
`;

S.ImageWrapper = styled.TouchableOpacity`
  margin-left: 10px;
`;
