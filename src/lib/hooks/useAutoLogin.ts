import { ChainId } from '@/data-model/ethereum/EthereumType';
import { User } from '@/data-model/user/UserType';
import { LoginRequest } from '@/pages/api/auth/login';
import { ACTIVE_USER_QUERY_KEY } from '@/queries/UserQuery';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { createSiweMessage, generateSiweNonce } from 'viem/siwe';

/**
 * Automatically logs in users who connect via Unicorn (autoconnect).
 * This replaces the automatic authentication that Privy provided.
 *
 * When a user auto-connects via Unicorn:
 * 1. Detect the connection via useAccount
 * 2. Get the wallet client for signing
 * 3. Create and sign a SIWE message
 * 4. Send to backend to create/retrieve user and set JWT cookies
 */
export function useAutoLogin() {
  const queryClient = useQueryClient();
  const { address, isConnected, connector } = useAccount();
  const { data: walletClient, isSuccess: walletReady } = useWalletClient();

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const hasAttemptedRef = useRef<string | null>(null);

  useEffect(() => {
    // Only auto-login for unicorn connector
    if (connector?.id !== 'unicorn') return;

    // Must be connected with a wallet client ready
    if (!isConnected || !address || !walletReady || !walletClient) return;

    // Prevent duplicate attempts for the same address
    if (hasAttemptedRef.current === address) return;

    // Check if user is already logged in
    const existingUser = queryClient.getQueryData<User | null>([
      ACTIVE_USER_QUERY_KEY,
    ]);
    if (existingUser) return;

    const performAutoLogin = async () => {
      setIsLoggingIn(true);
      setError(null);
      hasAttemptedRef.current = address;

      try {
        // Create SIWE message
        const message = createSiweMessage({
          domain: window.location.host,
          address: walletClient.account.address,
          statement: 'Sign in to Drip',
          uri: window.location.origin,
          version: '1',
          chainId: ChainId.BASE,
          nonce: generateSiweNonce(),
        });

        // Sign message with wallet
        const signature = await walletClient.signMessage({ message });

        const loginRequest: LoginRequest = { message, signature };

        // Verify signature on backend and create/retrieve user
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(loginRequest),
          credentials: 'include',
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData?.message || 'Auto-login failed');
        }

        const user = await res.json();

        // Update user cache
        queryClient.setQueryData([ACTIVE_USER_QUERY_KEY], user);
        await queryClient.refetchQueries({ queryKey: [ACTIVE_USER_QUERY_KEY] });

        console.log('[AutoLogin] Successfully logged in user:', user.id);
      } catch (err) {
        console.error('[AutoLogin] Failed:', err);
        setError(err instanceof Error ? err : new Error('Auto-login failed'));
        // Reset so user can try again
        hasAttemptedRef.current = null;
      } finally {
        setIsLoggingIn(false);
      }
    };

    performAutoLogin();
  }, [
    isConnected,
    address,
    connector?.id,
    walletReady,
    walletClient,
    queryClient,
  ]);

  return { isLoggingIn, error };
}
