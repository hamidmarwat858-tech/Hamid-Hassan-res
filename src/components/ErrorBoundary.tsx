import React from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';
import {RESTAURANT_INFO, buildWhatsAppUrl} from '../data/verifiedData';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Something went wrong while loading this section.';
    try {
      const parsed = JSON.parse(error.message) as {error?: string};
      if (parsed?.error?.toLowerCase().includes('quota exceeded')) {
        message = 'Our daily database limit was reached. Please try again later or call us directly.';
      }
    } catch {
      // Keep clean default copy
    }
    return {hasError: true, message};
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0B0A] text-[#F5F0E6] flex items-center justify-center px-6 py-20">
          <div className="max-w-lg w-full bg-[#141311] border border-[#C9A45E]/30 p-8 sm:p-10 text-center space-y-5">
            <AlertTriangle className="w-10 h-10 text-[#C9A45E] mx-auto" strokeWidth={1.5} />
            <h1 className="font-display text-3xl sm:text-4xl font-medium">
              Unable to Display This Page
            </h1>
            <p className="text-sm text-[#A69F93] leading-relaxed">{this.state.message}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  this.setState({hasError: false, message: ''});
                  window.location.hash = '#/';
                  window.location.reload();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Website</span>
              </button>
              <a
                href={buildWhatsAppUrl('Assalam-o-Alaikum Dawat-e-Khaas, I need help placing an order.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] border border-[#F5F0E6]/25 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] transition-colors"
              >
                <span>WhatsApp ({RESTAURANT_INFO.phoneDisplay})</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
