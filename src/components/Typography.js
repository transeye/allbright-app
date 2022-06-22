import React from 'react';
import styled from 'styled-components/native';



export const H1 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 48px;
  line-height: 62px;
  color: ${p => p.theme.txt.primo};
`;

export const H1Serif = styled(H1)`
  font-family: 'Roxborough CF';
`;

export const H1B = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 32px;
  line-height: 42px;
  color: ${p => p.color ?? p.theme.txt.primo};
  ${p => p.textAlign && `textAlign: ${p.textAlign};`}
`;

export const H1BSerif = styled(H1B)`
  font-family: 'Roxborough CF';
`;

export const H1C = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 30px;
  line-height: 38px;
  color: ${p => p.color ?? p.theme.txt.primo};
  ${p => p.textAlign ? `text-align: ${p.textAlign}` : ''};
`;

export const H1CSerif = styled(H1C)`
  font-family: 'Roxborough CF';
`;

export const H2 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 24px;
  line-height: 30px;
  color: ${p => p.theme.txt.primo};
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const H3 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: ${p => p?.weight ?? 'bold'};
  font-size: 20px;
  line-height: 25px;
  color: ${p => p.color ?? p.theme.txt.primo};
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const H4 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: ${p => p?.weight ?? 'bold'};
  font-size: 16px;
  line-height: 22px;
  color: ${p => p.color ?? p.theme.txt.primo};
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const B1 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 20px;
  color: ${p => p.theme.txt.primo};
`;



export const B4 = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: bold;
  font-size: 16px;
  line-height: 20px;
  color: ${p => p.theme.txt.primo};
`;



export const C = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-size: 14px;
  line-height: 15px;
  font-weight: ${p => p.weight || 'bold'};
  color: ${p => p.color || p.theme.txt.primo};
  opacity: ${p => p.opacity ?? 1};
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const CMX = styled.Text`
  /* font-family: 'HK Grotesk'; */
  /* letter-spacing: 1px; */
  /* font-size: 14px; */
  font-size: 15px;
  font-style: normal;
  font-weight: ${p => p?.weight ?? 'normal'};
  line-height: 21px;
  color: ${p => p.color || p.theme.txt.primo};
  ${p => p.letterSpacing ? `letter-spacing: ${p.letterSpacing}px;` : ''}
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const CM = styled.Text`
  font-family: 'HK Grotesk';
  font-style: ${p => p.fontStyle || 'normal'};
  font-weight: normal;
  font-size: 14px;
  line-height: 21px;
  color: ${p => p.color || p.theme.txt.primo};
  opacity: ${p => p.opacity ?? 1};
  ${p => p.textAlign && `textAlign: ${p.textAlign}`}
`;



export const CMB = styled(CM)`
  font-weight: bold;
`;



export const CS = styled.Text`
  flex-shrink: 1;
  /* font-family: 'HK Grotesk'; */
  font-size: 12px;
  line-height: 15px;
  font-style: ${p => p.fontStyle || 'normal'};
  font-weight: ${p => p?.weight || 'normal'};
  color: ${p => p.color ?? p.theme.txt.primo};
  opacity: ${p => p.opacity ?? 1};
`;


export const Link = styled(CS) `
  text-decoration: underline
`;


export const CSB = styled(CS)`
  font-family: 'HK Grotesk';
  font-weight: bold;
`;



export const CL = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 22px;
  color: ${p => p.color || p.theme.txt.primo};
  opacity: ${p => p?.opacity ?? 0.5};
`;



export const CXL = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: normal;
  font-size: 18px;
  line-height: 23px;
  color: ${p => p.color ?? p.theme.txt.primo};
  opacity: ${p => p.opacity ?? 1};
  ${p => p.textAlign && `textAlign: ${p.textAlign};`}
`;



export const XS = styled.Text`
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: ${p => p?.weight ?? 'normal'};
  font-size: 10px;
  line-height: 13px;
  color: ${p => p.color ?? p.theme.txt.primo};
  opacity: ${p => p?.opacity ?? 0.5};
  ${p => p.textAlign && `textAlign: ${p.textAlign};`}
`;



export const I = styled.Text`
  font-style: normal;
  font-weight: bold;
  font-size: 24px;
  line-height: 20px;
`;



export const Y = styled.Text`
  font-family: 'HK Grotesk';
  font-weight: ${p => p?.weight ?? 'normal'};
  font-size: ${p => p?.size ?? 13}px;
  line-height: ${p => p.height ?? 15}px;
  color: ${p => p.theme.txt.primo};
  opacity: ${p => p?.opacity ?? 0.5};
`;
