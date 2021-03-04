import React from 'react';
import styled from 'styled-components/native';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';


/**
 *
 *
 *
 */
const COPY_TEXT = [
  'AllBright Digital is a professional community',
  'for smart-minded women where you can expand',
  'your network, seek new opportunities, upskill',
  'and learn from industry experts.',
].join('');


/**
 *
 *
 *
 */
export default function AppStart(props) {

  return (
    <S.Container>
      <U.Space height={20} />
      <Icons.Logo />
      <U.Space height={40} />
      <S.Carousel>
        <S.BoxView />
        <U.Space height={20} />
        <T.H3>Welcome to AllBright Digital</T.H3>
        <U.Space height={5} />
        <T.CM style={{textAlign: 'center'}}>
          {COPY_TEXT}
        </T.CM>
      </S.Carousel>
      <S.SubContainer>
        <Button onPress={() => props.navigation.push('Register')}>
          <T.C>JOIN ALLBRIGHT</T.C>
        </Button>
        <U.Space height={10} />
        <Button isTertiary={true} onPress={() => props.navigation.push('Login')}>
          <T.C color={'rgb(65, 65, 67)'}>
            LOGIN
          </T.C>
        </Button>
      </S.SubContainer>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.SafeAreaView`
  flex: 1;
  width: 100%;
  align-items: center;
  background: rgb(249, 244, 241);
`;

S.Carousel = styled.View`
  flex: 1;
  width: 100%;
  align-items: center;
  padding: 0px 15px;
`;

S.BoxView = styled.View`
  background: rgb(242, 231, 223);
  width: 100%;
  height: 300px;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0px 15px;
  width: 100%;
  margin-bottom: 40px;
`;
