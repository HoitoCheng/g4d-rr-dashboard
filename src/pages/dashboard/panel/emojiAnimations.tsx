import styled, { keyframes } from "styled-components";

/* ─── Keyframes ─── */

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
`;

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
`;

const flicker = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
`;

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  30% { transform: translateY(-2px); }
  50% { transform: translateY(0); }
  80% { transform: translateY(-1px); }
`;

/* ─── Base ─── */

const EmojiBase = styled.span`
  display: inline-block;
  vertical-align: middle;
`;

/* ─── Animated components ─── */

export const PulseEmoji = styled(EmojiBase)`
  animation: ${pulse} 2s ease-in-out infinite;
`;

export const SpinEmoji = styled(EmojiBase)`
  animation: ${spin} 12s linear infinite;
`;

export const FloatEmoji = styled(EmojiBase)`
  animation: ${float} 4s ease-in-out infinite;
`;

export const FlickerEmoji = styled(EmojiBase)`
  animation: ${flicker} 2.5s ease-in-out infinite;
`;

export const BounceEmoji = styled(EmojiBase)`
  animation: ${bounce} 3s ease-in-out infinite;
`;
