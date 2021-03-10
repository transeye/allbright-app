import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
import Button from '../components/Button';


/**
 *
 *
 *
 */
export default function MyEvents(props) {

  const [ store, setStore ] = React.useState();
  React.useEffect(() => { getMyEvents(); }, []);

  return (
    <S.Container>
      <T.H1>MyEvents</T.H1>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getMyEvents() {}
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
`;
