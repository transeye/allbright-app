import React from 'react';
import styled from 'styled-components/native';
import * as Nav from '@react-navigation/native';

import * as U from '../components/Utils';
import * as Icons from '../components/Icons';
import * as T from '../components/Typography';
import * as AuthContext from '../components/AuthContext';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
export default function Settings(props) {

  const navigation = Nav.useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const opts = getOptions();

  return (
    <S.Container>
      <S.Header>
        <S.IconWrapper bg={'transparent'} onPress={() => navigation.goBack()}>
          <Icons.ShortArrow />
        </S.IconWrapper>
      </S.Header>
      <S.ScrollView>
        <S.ImageWrapper>
          <ImageInitials size={'tx'} isMe={true} />
          <U.Space height={20} />
          <T.H2>{auth.info.USER.name}</T.H2>
        </S.ImageWrapper>
        {opts.map(getOption)}
        <S.InnerBottom>
          <T.XS>App version: [APP VERSION]</T.XS>
        </S.InnerBottom>
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getOption(elm) {

    return (
      <S.Option key={elm.name} onPress={elm.onPress}>
        <T.C color={'rgb(0, 0, 0)'}>{elm.name}</T.C>
        <Icons.ShortArrow transform={[{rotate: '180deg'}]} />
      </S.Option>
    );
  }

  /**
   *
   *
   *
   */
  function getOptions() {

    return [
      { name: 'TEST',               onPress: () => navigation.push('Test')                    },
      { name: 'VIEW PROFILE',       onPress: () => navigation.push('Profile', auth.info.USER) },
      { name: 'ACCOUNT DETAILS',    onPress: () => navigation.push('Account')                 },
      { name: 'MEMBERSHIP',         onPress: () => navigation.push('Membership')              },
      { name: 'SUPPORT',            onPress: () => navigation.push('Support')                 },
      { name: 'PRIVACY POLICY',     onPress: () => navigation.push('Policy')                  },
      { name: 'TERMS & CONDITIONS', onPress: () => navigation.push('Terms')                   },
      { name: 'LOG OUT',            onPress: () => auth.onLogout()                            },
    ];
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  background: rgb(249, 244, 241);
  position: relative;
  flex: 1;
`;

S.Header = styled.View`
  zIndex: 1;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100px;
  padding-top: 55px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.ScrollView = styled.ScrollView`
  padding-top: 90px;
`;

S.IconWrapper = styled.TouchableOpacity`
  width: 50px;
  height: 38px;
  border-radius: 20px;
  background: ${props => props.bg ?? 'rgb(243, 233, 226)'};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-left: 5px;
  padding-right: 10px;
`;

S.ImageWrapper = styled.View`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
`;

S.Option = styled.TouchableOpacity`
  height: 55px;
  width: 100%;
  padding: 0px 15px;
  background: rgb(255, 255, 255);
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-color: rgb(242, 231, 223);
  border-bottom-width: 1px;
`;

S.InnerBottom = styled.View`
  width: 100%;
  margin-top: 60px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;
