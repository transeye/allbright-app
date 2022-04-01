import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components';
import FastImage from 'react-native-fast-image';
import * as T from './Typography';
import * as Atoms from '../atoms';
import Svg, { G, Path } from 'react-native-svg';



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
            {props.isAmbassador && (
              <S.AmbassadorContainer size={props.size}>
                <Ambassador />
              </S.AmbassadorContainer>
            )}
          </S.TouchContainer>
        );
}

    return (
      <S.Container size={props.size}>
        <S.Image size={props.size} source={{uri: maybeSrc}} />
        {props.isAmbassador && (
          <S.AmbassadorContainer size={props.size}>
            <Ambassador />
          </S.AmbassadorContainer>
        )}
      </S.Container>
    );
  }

  if (props.onPress) {
    return (
      <S.TouchContainer size={props.size} onPress={props.onPress}>
        <S.CM size={props.size}>{maybeInit}</S.CM>
        {props.isAmbassador && (
          <S.AmbassadorContainer size={props.size}>
            <Ambassador />
          </S.AmbassadorContainer>
        )}
      </S.TouchContainer>
    );
}


  return (
    <S.Container size={props.size}>
      <S.CM size={props.size}>{maybeInit}</S.CM>
      {props.isAmbassador && (
        <S.AmbassadorContainer size={props.size}>
          <Ambassador />
        </S.AmbassadorContainer>
      )}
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


function Ambassador() {
  return (
    <Svg viewBox="0 0 189.62 194.16">
    <G><G>
      <Path fill="#e2e79a" d="M151.82,194.16a153.17,153.17,0,0,1-41.63-5.79A152.3,152.3,0,0,1,64.84,167a151.05,151.05,0,0,1-57-75.79A149,149,0,0,1,0,43.52C0,29.59,2.68,13.5,6.55,0L5.93,1.93C3.14,11.67,42.49,22.07,42.49,32.08c0,11.65,1.9,34.63,5.65,45.72a108.88,108.88,0,0,0,16,30.48,108.24,108.24,0,0,0,57.66,39.49,110,110,0,0,0,30,4.19c9.14,0,18.28,41.88,27.16,39.6l10.64-2.18A152.17,152.17,0,0,1,151.82,194.16Z"/>
      <Path fill="#3a3b39" d="M35.77,73.63l1.12,5.17L16.45,83.24l-.77-3.53,15.43-3.35L16.34,74.1l-.74-3.42L28.1,62.5,12.68,65.85l-.77-3.54,20.44-4.43,1.12,5.18L20.36,71.45Z"/>
      <Path fill="#3a3b39" d="M18.61,89.24,38,81.45l2.69,6.7c1.54,3.82.62,6.86-2.43,8.08a4.83,4.83,0,0,1-4.94-.55c.12,2.46-1.1,4.17-3.51,5.14-3.55,1.43-6.59-.08-8.18-4ZM23,91.36l1.57,3.91c.88,2.17,2.21,2.87,4,2.14s2.29-2.17,1.54-4l-1.68-4.19ZM31.47,88l1.42,3.55a2.53,2.53,0,0,0,3.53,1.58c1.47-.59,1.92-1.95,1.21-3.72L36.28,86Z"/>
      <Path fill="#3a3b39" d="M33.15,119.23l2.91-3.5-4.19-7.2-4.48.78-2-3.41,22.25-3.3L49,105,35.12,122.63Zm2.11-11.29,3,5.15,5.52-6.63Z"/>
      <Path fill="#3a3b39" d="M41.37,121.09l2.85,2.22a4.34,4.34,0,0,0-.27,6.05c1.22,1.54,3,2,4.41.95s1-2.76.2-5.55c-1.24-4-1.14-6.64,1.35-8.6s6.08-1.47,8.49,1.61a6.71,6.71,0,0,1,.88,7.28l-3.16-1.18a4,4,0,0,0-.32-4.21,2.54,2.54,0,0,0-3.61-.71c-1.19.93-1,2.4-.1,5.43,1.2,3.79,1.29,6.54-1.33,8.6-2.9,2.27-6.77,1.63-9.4-1.72S38.75,123.93,41.37,121.09Z"/>
      <Path fill="#3a3b39" d="M52.69,135.22l3.12,1.84a4.34,4.34,0,0,0,.52,6c1.4,1.38,3.25,1.63,4.49.37s.69-2.87-.52-5.54c-1.75-3.81-2-6.44.23-8.7s5.83-2.25,8.63.49A6.7,6.7,0,0,1,71,136.83l-3.28-.77a4,4,0,0,0-.86-4.14,2.55,2.55,0,0,0-3.68-.23c-1.06,1.08-.73,2.52.61,5.4,1.68,3.61,2.12,6.33-.21,8.71-2.58,2.64-6.5,2.49-9.54-.49S50.46,138.38,52.69,135.22Z"/>
      <Path fill="#3a3b39" d="M74,161.27l1.29-4.37-6.71-5-3.81,2.5-3.17-2.34,19.11-11.87,2.2,1.62L77.12,163.6Zm-2.54-11.2,4.79,3.54,2.42-8.28Z"/>
      <Path fill="#3a3b39" d="M80.92,165.84l9.72-18.52,5.34,2.8c6.12,3.21,7.84,8.45,4.69,14.46s-8.19,7.32-14.43,4Zm4.74-1.26,1.8.94c4.29,2.25,7.55,2,10.06-2.75s.9-7.62-3.13-9.74l-2.09-1.1Z"/>
      <Path fill="#3a3b39" d="M103.25,165.6c2.07-6.24,7.26-9.1,12.87-7.24s8.1,7.25,6,13.51-7.26,9.06-12.9,7.19S101.2,171.79,103.25,165.6Zm15.45,5.12c1.45-4.37,0-7.86-3.67-9.09s-6.9.69-8.36,5.1,0,7.83,3.67,9S117.27,175.05,118.7,170.72Z"/>
      <Path fill="#3a3b39" d="M139.46,185.38l-4.16-.68-3.67-9.51c-.42-.05-.79-.11-1.07-.16l-1.45-.24-1.43,8.65-3.57-.6,3.42-20.63,6.66,1.1c5,.82,6.63,3.47,6,7.1-.48,2.92-2.14,4.56-4.71,5Zm-9.83-13.73,2.74.46c2.13.35,3.92,0,4.29-2.24s-1.25-3.08-3.36-3.43l-2.73-.46Z"/>
      <Path fill="#3a3b39" d="M12.94,37.63c1.13-3.1-1.07-3.9-2.1-3.8s-1.77,1.63-1.57,3.72a13.76,13.76,0,0,0,3.16,7.1l0-.08c-1.68-2.24.26-6.35.47-6.94m-1.2,22.8h.07c-.22-2.19,1.25-3.55,4.34-5.6L30.7,45.21,15.33,39.34v.11l8.8,3.37-8.87,5.56c-2.23,1.39-4.45,1.93-4.73-1h-.07Z"/>
    </G></G>
    </Svg>);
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

S.AmbassadorContainer = styled.View`
  position: absolute;
  height: 100%;


  ${(props) => {
    switch (props.size) {
      case 'sml': return 'top: 5px; left: -1px; width: 16px;';
      case 'mid': return 'top: 7px; left: -1px; width: 26px;';
      case 'big': return 'top: 9px; left: -1px; width: 32px;';
      case 'xl': return 'top: 10px; left: -1px;  width: 35px;';
      case 'xxl': return 'top: 13px; left: -1px;  width: 48px;';
      case 'px': return 'top: 21px; left: -1px; width: 77px;';
      case 'pxl': return 'top: 24px; left: -1px; width: 87px;';
      case 'tx': return 'top: 33px; left: -1px; width: 122px;';
    }
  }}
`;
