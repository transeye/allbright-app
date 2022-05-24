import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components';
import FastImage from 'react-native-fast-image';
import * as T from './Typography';
import * as Atoms from '../atoms';
import * as I from './Icons';



export default function ImageInitials(props) {

  const currUser = Recoil.useRecoilValue(Atoms.userState);
  const [ isError, setIsError ] = React.useState(false);
  const maybeSrc = (props.imageSrc ?? props.imgSrc ?? props.plainProfileUrl ?? props.profileImageUrl ?? props.photoURL);
  const maybeInit = getMaybeInit().toUpperCase();

  if (props.isMe) {

    const { isMe, ...rest } = props;

    return (
      <ImageInitials
        size={props.size}
        {...currUser}
        {...rest}
      />
    );
  }

  if (maybeSrc && !isError) {

    if (props.onPress) {
        return (
          <S.TouchContainer size={props.size} onPress={props.onPress}>
            <S.Image size={props.size} source={{uri: maybeSrc}} />
            {props.isAmbassador && <Ambassador size={props.size} />}
          </S.TouchContainer>
        );
}

    return (
      <S.Container size={props.size}>
        <S.Image size={props.size} source={{uri: maybeSrc}} />
        {props.isAmbassador && <Ambassador size={props.size} />}
      </S.Container>
    );
  }

  if (props.onPress) {
    return (
      <S.TouchContainer size={props.size} onPress={props.onPress}>
        <S.CM size={props.size}>{maybeInit}</S.CM>
        {props.isAmbassador && <Ambassador size={props.size} />}
      </S.TouchContainer>
    );
}


  return (
    <S.Container size={props.size}>
      <S.CM size={props.size}>{maybeInit}</S.CM>
      {props.isAmbassador && <Ambassador size={props.size} />}
    </S.Container>
  );


  function getMaybeInit() {

    if (props.icon) {return props.icon;}
    if (props.inits) {return props.inits;}
    if (!props.firstName && !props.lastName) {return trySplitName();}
    if (!props.firstName) {return props.lastName?.charAt(0);}
    if (!props.lastName) {return props.firstName?.charAt(0);}
    return props.firstName?.charAt(0) + props.lastName?.charAt(0);
  }


  function trySplitName() {

    if (!props.name) {return '';}
    const parts = props.name.split(' ');
    return parts.map(elm => elm?.charAt(0)).join('');
  }
}


function Ambassador(props) {
  return (
    <S.AmbassadorRing size={props.size}>
      <S.AmbassadorIconContainer size={props.size}>
        <I.Ambassador size={getAmbassadorIconSize()} />
      </S.AmbassadorIconContainer>
    </S.AmbassadorRing>
  );


  function getAmbassadorIconSize() {
    switch (props.size) {
      case 'px': return 21;
      case 'pxl': return 33;
      case 'tx': return 40;
    }
  }
}


const S = {};

S.Container = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.due};
  width: 32px;
  height: 32px;
  border-radius: 200px;
  ${props => {
    if (!props.size) {return '';}
    if (props.size === 'sml') {return 'width: 25px; height: 25px';}
    if (props.size === 'mid') {return 'width: 40px; height: 40px';}
    if (props.size === 'big') {return 'width: 50px; height: 50px';}
    if (props.size === 'xl')  {return 'width: 55px; height: 55px';}
    if (props.size === 'xxl') {return 'width: 75px; height: 75px';}
    if (props.size === 'px')  {return 'width: 120px; height: 120px';}
    if (props.size === 'pxl') {return 'width: 135px; height: 135px';}
    if (props.size === 'tx')  {return 'width: 190px; height: 190px';}
  }}
`;

S.TouchContainer = styled.TouchableOpacity.attrs(p => ({

}))`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.due};
  width: 32px;
  height: 32px;
  border-radius: 200px;
  ${props => {
    if (!props.size) {return '';}
    if (props.size === 'sml') {return 'width: 25px; height: 25px';}
    if (props.size === 'mid') {return 'width: 40px; height: 40px';}
    if (props.size === 'big') {return 'width: 50px; height: 50px';}
    if (props.size === 'xl')  {return 'width: 55px; height: 55px';}
    if (props.size === 'xxl') {return 'width: 75px; height: 75px';}
    if (props.size === 'px')  {return 'width: 120px; height: 120px';}
    if (props.size === 'pxl') {return 'width: 135px; height: 135px';}
    if (props.size === 'tx')  {return 'width: 190px; height: 190px';}
  }}
`;

S.Image = styled(FastImage)`
  resize-mode: cover;
  width: 32px;
  height: 32px;
  border-radius: 200px;
  background: ${p => p.theme.bg.due};
  ${props => {
    if (!props.size) {return '';}
    if (props.size === 'sml') {return 'width: 25px; height: 25px';}
    if (props.size === 'mid') {return 'width: 40px; height: 40px';}
    if (props.size === 'big') {return 'width: 50px; height: 50px';}
    if (props.size === 'xl')  {return 'width: 55px; height: 55px';}
    if (props.size === 'xxl') {return 'width: 75px; height: 75px';}
    if (props.size === 'px')  {return 'width: 120px; height: 120px';}
    if (props.size === 'pxl') {return 'width: 135px; height: 135px';}
    if (props.size === 'tx')  {return 'width: 190px; height: 190px';}
  }}
`;

S.CM = styled(T.CM)`
  color: ${p => p.theme.txt.primo};
  ${props => {
    if (!props.size) {return '';}
    if (props.size === 'sml') {return 'font-size: 12px;';}
    if (props.size === 'mid') {return 'font-size: 14px;';}
    if (props.size === 'big') {return 'font-size: 18px; line-height: 24px;';}
    if (props.size === 'xl')  {return 'font-size: 18px; line-height: 24px;';}
    if (props.size === 'xxl') {return 'font-size: 22px; line-height: 30px;';}
    if (props.size === 'px')  {return 'font-size: 30px; line-height: 50px;';}
    if (props.size === 'pxl') {return 'font-size: 35px; line-height: 45px;';}
    if (props.size === 'tx')  {return 'font-size: 60px; line-height: 90px;';}
  }}
`;

S.AmbassadorRing = styled.View`
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;

  border: solid #06BDB6;
  border-radius: 100px;

  ${(props) => {
    switch (props.size) {
      case 'big': return 'border-width: 3px;';
      case 'xl': return 'border-width: 3px;';
      case 'xxl': return 'border-width: 3px;';
      case 'pxl': return 'border-width: 3px;';
      case 'tx': return 'border-width: 4px;';
      default: return 'border-width: 2px;';
    }
  }}
`;


S.AmbassadorIconContainer = styled.View`
  position: absolute;

  ${(props) => {
    switch (props.size) {
      case 'big': return 'top: 28px; right: -8px; ';
      case 'xl': return 'top: 28px; right: -8px; ';
      case 'xxl': return 'top: 46px; right: -6px; ';
      case 'px': return 'top: 82px; right: 0px; ';
      case 'pxl': return 'top: 96px; right: 0px;';
      case 'tx': return 'top: 126px; right: 0px;';
      default: return 'display: none;';
    }
  }}
`;
