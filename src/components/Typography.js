import styled from 'styled-components/native';


function base(p) {
  let formatting = '';
  formatting += `color: ${p.colour ? p.colour : p.theme.txt.primo};`;
  if (p.weight) formatting += `font-weight: ${p.weight};`;
  if (p.fontStyle) formatting += `font-style: ${p.fontStyle};`;
  if (p.textAlign) formatting += `text-align: ${p.textAlign};`;
  if (p.opacity) formatting += `opacity: ${p.opacity};`;
  return formatting;
}

export const H1 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 48px;
`;

export const H2 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 32px;
  font-weight: ${p => p?.weight ?? 'bold'};
`;

export const H3 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 24px;
  font-weight: ${p => p?.weight ?? 'bold'};
`;

export const H4 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 20px;
  font-weight: ${p => p?.weight ?? 'bold'};
`;

export const H5 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 16px;
  font-weight: ${p => p?.weight ?? 'bold'};
`;

export const H6 = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 12px;
  font-weight: ${p => p?.weight ?? 'bold'};
`;

export const H1Rox = styled.Text`
  ${base}
  font-family: Roxborough CF;
  font-size: 64px;
`;

export const H2Rox = styled.Text`
  ${base}
  font-family: Roxborough CF;
  font-size: 32px;
`;

export const H3Rox = styled.Text`
  ${base}
  font-family: Roxborough CF;
  font-size: 24px;
`;

export const CXXL = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 24px;
`;

export const CXL = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 18px;
`;

export const CL = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 16px;
`;

export const CM = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 14px;
`;

export const CS = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 12px;
  flex-shrink: 1;
`;

export const CXS = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 10px;
`;

export const Link = styled(CS) `
  text-decoration: underline
`;



// old: to be removed
export const H1C = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-weight: bold;
  font-size: 30px;
  line-height: 38px;
`;

export const CMX = styled.Text`
  ${base}
  font-family: 'HK Grotesk';
  font-size: 15px;
  ${p => p.letterSpacing ? `letter-spacing: ${p.letterSpacing}px;` : ''}
`;

