import React from 'react';
import styled from 'styled-components/native';
import * as T from '../src/components/Typography';
import MoreText from '../src/components/MoreText';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <S.InnerContainer>
        <MoreText numberOfLines={2}>
          <T.CM>
            Lorem ipsum dolor sit amet, consectetur
            adipiscing elit. Sed commodo maximus mi
            eu convallis. Quisque est justo, maximus
            vitae consectetur convallis, lobortis
            blandit tortor. Nulla a elementum urna.
            Nulla lacinia lacus dapibus pellentesque
            cursus. Quisque in est vitae ante lobortis
            posuere sit amet quis libero. In dapibus
            volutpat purus, vel blandit nulla hendrerit
            sodales.
          </T.CM>
        </MoreText>
        <S.Space />
        <MoreText numberOfLines={2}>
          <T.CM>
            Lorem ipsum dolor sit amet, consectetur
          </T.CM>
        </MoreText>
      </S.InnerContainer>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
`;

S.Space = styled.View`
  height: 100px;
`;

S.InnerContainer = styled.View`

`;
