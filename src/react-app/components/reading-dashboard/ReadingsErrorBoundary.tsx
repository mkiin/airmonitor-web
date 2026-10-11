import type { ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";

type Props = {
  children: ReactNode;
  onReset: () => void;
};

export function ReadingsErrorBoundary({ children, onReset }: Props) {
  return (
    <ErrorBoundary
      onReset={onReset}
      fallbackRender={({ resetErrorBoundary }) => (
        <div role="alert">
          <p>測定データを読み込めませんでした</p>
          <button type="button" onClick={resetErrorBoundary}>
            再試行
          </button>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
