import React from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator, useColorScheme } from 'react-native';
import * as R from 'ramda';
import * as T from './Typography';
import * as theme from './Theme';



export default function Button(props) {

  const currScheme = useColorScheme();
  const isDark = (currScheme === 'dark');

  return (
    <S.Container {...props}>
      {getChildren()}
    </S.Container>
  );


  function getChildren() {

    if (props.isLoading) return <S.ActivityIndicator />;

    const arrayChildren = React.Children.toArray(props.children);
    if (!R.isEmpty(arrayChildren) && R.all(React.isValidElement, arrayChildren)) return props.children;

    const fontColour = props.isWhite || props.isSecondary ? '' : (props.background ? getFontColour(props.background) : 'white');
    return (
      <TT.C color={fontColour}>
        {props.name || props.children}
      </TT.C>
    );
  }
}



export function TinyButton(props) {

  const subProps = {
    onPress: props.onPress,
    ...props,
  };

  return (
    <SS.Container {...subProps}>
      {getChildren()}
    </SS.Container>
  );


  function getChildren() {

    if (props.isLoading) return <S.ActivityIndicator />;

    if (React.isValidElement(props.children)) return props.children;

    const fontColour = props.isWhite || props.isSecondary ? '' : (props.background ? getFontColour(props.background) : 'white');
    return (
      <TT.C color={fontColour}>
        {props.name || props.children}
      </TT.C>
    );
  }
}

function getFontColour(bgColour) {
  const colour = (bgColour.charAt(0) === '#') ? bgColour.substring(1, 7) : bgColour;
  const r = parseInt(colour.substring(0, 2), 16); // hexToR
  const g = parseInt(colour.substring(2, 4), 16); // hexToG
  const b = parseInt(colour.substring(4, 6), 16); // hexToB

  return (((r * 0.299) + (g * 0.587) + (b * 0.114)) > 186) ? theme.colours.pebbleBlack : 'white';    
}


const S = {};

S.Container = styled.TouchableOpacity`
  width: 100%;
  height: 45px;
  border-radius: 50px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  opacity: ${props => props.disabled ? 0.4 : 1};
  background: ${props => {
    if (props.background) return props.background;
    if (props.isSecondary) return props.theme.bg.due;
    if (props.isWhite) return props.theme.bg.primo;
    return props.theme.colours.cta;
  }};
`;

S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({
  size: 'small',
  color: p.theme.bg.primo,
}))`

`;



const TT = {};

TT.C = styled(T.C)`
  line-height: 18px;
`;



const SS = {};

SS.Container = styled.TouchableOpacity`
  border-radius: 24px;
  background: ${p => p.isCta ? p.theme.colours.cta : p.theme.bg.due};
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
`;
