import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-black p-8 text-red-500 font-mono text-center">
          <h2 className="mb-4 text-3xl font-bold">App Crashed</h2>
          <p className="mb-4 text-zinc-400">Please send this error to the agent:</p>
          <pre className="whitespace-pre-wrap rounded bg-zinc-900 p-4 border border-zinc-800 break-all max-w-4xl text-left">
            {this.state.error?.message}
          </pre>
          <pre className="mt-4 text-xs text-zinc-600 max-w-4xl max-h-64 overflow-auto text-left">
            {this.state.error?.stack}
          </pre>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-8 px-6 py-3 bg-zinc-800 rounded font-bold hover:bg-zinc-700 transition"
          >
            Reload App
          </button>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
