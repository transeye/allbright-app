import React from 'react';
import RN from 'react-native';
import styled from 'styled-components/native';
import * as R from 'ramda';
import * as T from './Typography';
import * as theme from './Theme';



export default function Button(props) {

  return (
    <S.Container {...props}>
      {getChildren()}
    </S.Container>
  );


  function getChildren() {

    if (props.isLoading) return <S.ActivityIndicator />;

    const arrayChildren = React.Children.toArray(props.children);
    if (!R.isEmpty(arrayChildren) && R.all(React.isValidElement, arrayChildren)) return props.children;

    const fontColour = props.isWhite || props.isSecondary ? theme.colours.charcoal : (props.background ? getFontColour(props.background) : 'white');
    return (
      <T.CM colour={fontColour}>
        {props.name || props.children}
      </T.CM>
    );
  }
}



export function TinyButton(props) {
  const currScheme = RN.useColorScheme();

  const subProps = {
    onPress: props.onPress,
    ...props,
  };

  return (
    <S.TinyContainer {...subProps}>
      {getChildren()}
    </S.TinyContainer>
  );


  function getChildren() {

    if (props.isLoading) return <S.ActivityIndicator />;

    if (React.isValidElement(props.children)) return props.children;

    const defaultFont = theme[currScheme].txt.primo;
    const fontColour = props.isCta ? 'white' : (props.background ? getFontColour(props.background) : defaultFont);
    return (
      <T.CM colour={fontColour}>
        {props.name || props.children}
      </T.CM>
    );
  }
}

function getFontColour(bgColour) {
  const colour = (bgColour.charAt(0) === '#') ? bgColour.substring(1, 7) : bgColour;
  const r = parseInt(colour.substring(0, 2), 16); // hexToR
  const g = parseInt(colour.substring(2, 4), 16); // hexToG
  const b = parseInt(colour.substring(4, 6), 16); // hexToB

  return (((r * 0.299) + (g * 0.587) + (b * 0.114)) > 186) ? theme.colours.charcoal : 'white';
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
    if (props.isSecondary) return props.theme.bg.overlay;
    if (props.isWhite) return props.theme.bg.card;
    return props.theme.colours.teal;
  }};
`;

S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({
  size: 'small',
  color: p.theme.bg.card,
}))`
`;

S.TinyContainer = styled.TouchableOpacity`
  border-radius: 24px;
  background: ${p => p.isCta ? p.theme.colours.teal : p.theme.bg.overlay};
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
`;
