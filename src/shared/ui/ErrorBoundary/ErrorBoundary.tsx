import { Component, ReactNode, ErrorInfo } from "react";
import { AppRoutes } from "@shared/config";
import { COMMON_TEXTS } from "@shared/config/texts";
import { tokenControl } from "@shared/lib/tokenControl";

type TFallbackRender = (reset: () => void) => ReactNode;

interface IProps {
  children: ReactNode;
  fallback?: ReactNode | TFallbackRender;
  /** Смена значения сбрасывает упавшую границу — например, `pathname` маршрута. */
  resetKey?: unknown;
  /** Подпись в консоли, чтобы по логу было понятно, какой блок упал. */
  name?: string;
}

interface IState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<IProps, IState> {
  public state: IState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): IState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `[ErrorBoundary${this.props.name ? `: ${this.props.name}` : ""}]`,
      error,
      errorInfo.componentStack,
    );

    if (error.name === "NotFoundError" || error.message?.includes("insertBefore")) {
      const token = tokenControl.get();
      if (!token && window.location.pathname !== AppRoutes.LOGIN) {
        window.location.replace(AppRoutes.LOGIN);
      }
    }
  }

  public componentDidUpdate(prevProps: IProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  private reset = () => {
    this.setState({ hasError: false });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.replace("/");
  };

  private renderFallback() {
    const { fallback } = this.props;
    if (typeof fallback === "function") return fallback(this.reset);
    return fallback;
  }

  public render() {
    return this.state.hasError ? (
      this.renderFallback() ?? (
        <div className="min-h-screen flex items-center justify-center bg-th-base text-white p-6">
          <div className="max-w-md w-full bg-th-raised border border-th-high rounded-3xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
              !
            </div>
            <h2 className="text-xl font-bold mb-2">Произошла ошибка при отображении</h2>
            <p className="text-sm text-slate-400 mb-6">
              Приложение столкнулось с непредвиденной ошибкой. Попробуйте обновить страницу.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-5 py-2.5 rounded-xl bg-th-accent-600 hover:bg-th-accent-500 font-semibold text-sm transition-colors cursor-pointer"
              >
                Обновить страницу
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="px-5 py-2.5 rounded-xl bg-th-high hover:bg-th-higher font-semibold text-sm transition-colors cursor-pointer"
              >
                {COMMON_TEXTS.toHome}
              </button>
            </div>
          </div>
        </div>
      )
    ) : (
      this.props.children
    );
  }
}
