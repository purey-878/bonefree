import { css } from 'styled-components';

export const homeCard = css`
  border: 1px solid var(--home-line, #dbe2ce);
  border-radius: 24px 24px 24px 8px;
  background: var(--home-paper, #fffaf0);
  box-shadow: 0 4px 0 #7baf4b33;
`;

export const homeKicker = css`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: fit-content;
  padding: 6px 10px;
  border-radius: 9px 9px 3px 9px;
  background: var(--home-mint, #e6efd7);
  color: #285442;
  font-size: .68rem;
  font-weight: 750;
  line-height: 1.4;
  svg { flex-shrink: 0; }
`;

export const homeHeading = css`
  color: #294b3e;
  font-size: clamp(1.85rem, 3.4vw, 2.9rem);
  font-weight: 850;
  line-height: 1.1;
  letter-spacing: -.035em;
  text-wrap: balance;
`;
