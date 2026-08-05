import { Component, type ErrorInfo, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

interface State {
  error: Error | null;
}

/**
 * WebGL and worker failures surface as exceptions during render or in an
 * effect. Without a boundary the whole tree unmounts and the user is left with
 * a blank page and no idea what happened.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled error in the viewer UI", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="grid h-full place-items-center p-6">
        <div className="panel max-w-md p-5 text-center">
          <Icon name="warning" size={22} className="mx-auto mb-2 text-rose-500" />
          <h1 className="text-base font-semibold">Something went wrong</h1>
          <p className="mt-1.5 text-sm text-shell-500 dark:text-shell-400">
            {error.message || "The viewer stopped unexpectedly."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-sky-500 px-4 text-sm font-medium text-white hover:bg-sky-400"
          >
            <Icon name="refresh" size={15} />
            Reload the app
          </button>
        </div>
      </div>
    );
  }
}
