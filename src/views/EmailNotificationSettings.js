import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {ActivityIndicator, Switch} from 'react-native';
import * as Sentry from '@sentry/react-native';
import * as R from 'ramda';

import * as Atoms from '../atoms';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';

export default function EmailNotificationSettings() {
  const [userState, setUserState] = Recoil.useRecoilState(Atoms.userState);

  const [state, setState] = React.useState(userState.notificationsEmail);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => { initialiseSettings(); }, []);
  React.useEffect(() => { saveState(); }, [state]);

  return (
    <S.Container>
    {isLoading ? (
      <>
        <U.Space height={40} />
        <ActivityIndicator size={'large'} />
      </>
    ) : (
      <>
        {state && (
          <S.Section>
            <BinarySetting
              displayName="Receive email when someone sends you a direct message"
              value={state?.directMessages}
              onValueChange={() => onChange('directMessages')}
            />
          </S.Section>
          )}
        <S.ErrorSection>
          <T.CM colour="red">{error}</T.CM>
        </S.ErrorSection>
      </>
    )}
    </S.Container>
  );


  async function initialiseSettings() {
    const directMessages = userState.notificationsEmail?.directMessages ?? true;

    setState({
      directMessages,
    });
    setIsLoading(false);
  }

  async function onChange(name) {
    setState((previousState) => {
      let nextState = {...previousState};
      nextState[name] = !previousState[name];

      return nextState;
    });
  }


  async function saveState() {
    if (!state || Object.keys(state).length === 0) {return;}

    if (!R.equals(state, userState.notificationsEmail)) {
      try {
        const nextUserState = await f.patch('users', userState.id, {notificationsEmail: state});
        setUserState(nextUserState);
      } catch (err) {
        setError('There was an error updating your notifications. Please try again later.');
        Sentry.captureException(err);
      }
    }
  }
}

function BinarySetting(props) {
  const {displayName, value, onValueChange, disabled} = props;

  return (
    <S.BinarySettingContainer>
      <S.BinarySettingLabel color={disabled && '#999796'} numberOfLines={2}>
        {displayName}
      </S.BinarySettingLabel>

      <Switch
        trackColor={{false: '#F8F4F1', true: '#F8F4F1'}}
        thumbColor={value ? '#06BDB6' : '#ECDCD0'}
        ios_backgroundColor="#FFF"
        onValueChange={onValueChange}
        value={value}
        disabled={disabled}
      />
    </S.BinarySettingContainer>
  );
}

const S = {};

S.Container = styled.View`
`;

S.Section = styled.View`
  padding: 10px 15px;
  padding-bottom: 0px;
`;

S.ErrorSection = styled.View`
  padding: 10px 15px;
`;

S.BinarySettingContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.BinarySettingLabel = styled(T.CM)`
  flex-basis: 80%;
`;


