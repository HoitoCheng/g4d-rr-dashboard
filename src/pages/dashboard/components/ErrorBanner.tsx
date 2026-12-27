import styled from "styled-components";

const Banner = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: 6px;
  backdrop-filter: blur(6px);
`;

const Icon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  color: #ef4444;
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #dc2626;
  margin-bottom: 2px;
`;

const Message = styled.div`
  font-size: 12px;
  color: #b91c1c;
  opacity: 0.8;
`;

const RetryButton = styled.button`
  padding: 8px 18px;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 6px;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.2s;

  &:hover {
    background: rgba(239, 68, 68, 0.18);
    border-color: rgba(239, 68, 68, 0.5);
  }
`;

interface ErrorBannerProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export default function ErrorBanner({ title, message, retryLabel, onRetry }: ErrorBannerProps) {
  return (
    <Banner>
      <Icon>!</Icon>
      <Content>
        <Title>{title ?? "Failed to load data"}</Title>
        {message && <Message>{message}</Message>}
      </Content>
      {onRetry && (
        <RetryButton onClick={onRetry}>
          {retryLabel ?? "Retry"}
        </RetryButton>
      )}
    </Banner>
  );
}
