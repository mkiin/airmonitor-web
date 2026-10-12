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
        <div role="alert" className="neo-surface p-12 text-center">
          <h2 className="text-xl font-bold">
            測定データを読み込めませんでした
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            接続を確認して、もう一度お試しください。
          </p>
          <button
            type="button"
            onClick={resetErrorBoundary}
            className="neo-action bg-primary text-primary-foreground mt-5 rounded-lg px-5 py-2.5 font-bold"
          >
            再試行
          </button>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
