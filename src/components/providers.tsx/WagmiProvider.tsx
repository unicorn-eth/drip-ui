import { WAGMI_CONFIG } from '@/lib/wagmi-config';
import { useAutoLogin } from '@/lib/hooks/useAutoLogin';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider as Wagmi } from 'wagmi';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const UnicornAutoConnect = dynamic(
  () => import('@unicorn.eth/autoconnect').then(mod => mod.UnicornAutoConnect),
  { ssr: false },
);

const queryClient = new QueryClient();

/**
 * Inner component that can use wagmi hooks after provider is mounted.
 * Handles auto-login for Unicorn connections.
 */
function AutoLoginHandler({ children }: { children: React.ReactNode }) {
  const { isLoggingIn, error } = useAutoLogin();

  if (error) {
    console.warn('[WagmiProvider] Auto-login error:', error.message);
  }

  return <>{children}</>;
}

export function WagmiProvider({ children }: { children: React.ReactNode }) {
  const [debug] = useState(process.env.NODE_ENV === 'development');

  return (
    <Wagmi config={WAGMI_CONFIG}>
      <QueryClientProvider client={queryClient}>
        <AutoLoginHandler>{children}</AutoLoginHandler>
        <UnicornAutoConnect debug={debug} />
      </QueryClientProvider>
    </Wagmi>
  );
}
