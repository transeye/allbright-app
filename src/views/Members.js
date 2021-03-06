import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';

/**
 *
 *
 *
 */
export default function Members(props) {

  const [ users, setUsers ] = React.useState([1, 2, 3, 4, 5]);
  React.useEffect(() => {}, []);

  return (
    <S.Container>
      <S.SearchInput
        placeholder={'Search members...'}
        placeholderTextColor={'rgba(25, 25, 26, 0.5)'}
      />
      {users?.map(getUser)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getUser(elm, idx) {

    return (
      <S.InnerContainer key={idx}>
        <ImageInitials size={'mid'} />
      </S.InnerContainer>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView`
  flex: 1;
`;

S.SearchInput = styled.TextInput`
  height: 40px;
  margin: 10px 15px;
  padding-left: 10px;
  background: rgb(255, 255, 255);
  border-radius: 4px;
  border-color: rgb(242, 231, 223);
  border-width: 1px;
`;

S.InnerContainer = styled.View`
  padding: 5px 15px;
  margin-bottom: 10px;
`;
