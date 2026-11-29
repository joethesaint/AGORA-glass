import { Component, type ReactNode } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
  componentStack: string | null;
  expanded: boolean;
  copied: boolean;
}

// Catches render-time crashes that would otherwise unmount the whole app
// (e.g. PrivyProvider throwing on an invalid app ID) and shows a dismissable,
// toast-styled fallback with the trace instead of a blank screen.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, componentStack: null, expanded: false, copied: false };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error('GLASS: uncaught render error', error, info.componentStack);
    this.setState({ componentStack: info.componentStack });
  }

  handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const { error, componentStack } = this.state;
    if (error) {
      const textToCopy = `Subject: ${error.message}\n\nTrace:\n${error.stack}${componentStack ? `\n\nComponent stack:${componentStack}` : ''}`;
      navigator.clipboard.writeText(textToCopy);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    }
  }

  render() {
    const { error, componentStack, expanded, copied } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="min-h-screen bg-[#0B0E14] flex items-end justify-end p-6">
        <div className="max-w-sm w-full bg-[#0B0E14] border border-[#FF3B3B]/40 rounded-xl shadow-2xl overflow-hidden relative">
          <button
            onClick={() => this.setState({ expanded: !expanded })}
            className="w-full flex items-start gap-3 p-4 text-left"
          >
            <div className="p-2 rounded-lg border border-[#FF3B3B] text-[#FF3B3B] bg-[#FF3B3B]/10 flex-shrink-0">
              <AlertTriangle size={14} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">Application failed to load</p>
              <p className="text-xs text-[#8A93A3] mt-1 break-words">{error.message}</p>
              <p className="text-[10px] text-[#00A3FF] mt-2 flex items-center gap-1">
                {expanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                {expanded ? 'Hide' : 'Show'} trace
              </p>
            </div>
          </button>
          
          <button 
            onClick={this.handleCopy}
            className="absolute top-4 right-4 p-2 bg-[#1E2532] rounded border border-[#2D3748] text-[#8A93A3] hover:text-white hover:bg-[#2D3748] transition-colors shadow-lg z-10"
            title="Copy Subject and Trace"
          >
            {copied ? <Check size={14} className="text-[#00D98F]" /> : <Copy size={14} />}
          </button>

          {expanded && (
            <pre className="text-[10px] text-[#8A93A3] bg-black/40 border-t border-[#1E2532] p-3 max-h-64 overflow-auto whitespace-pre-wrap relative group">
              {error.stack}
              {componentStack ? `\n\nComponent stack:${componentStack}` : ''}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
