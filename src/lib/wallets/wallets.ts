import { useAccount } from 'wagmi';

/**
 * Check if the connector is a smart wallet (Unicorn or Coinbase Smart Wallet)
 */
export const isSmartWallet = (connectorId?: string) => {
  return connectorId === 'unicorn' || connectorId === 'coinbaseWalletSDK';
};

/**
 * Hook to get the connected wallet info
 * Replaces the old Privy-based useDripWallet
 */
export const useDripWallet = () => {
  const { address, isConnected, connector } = useAccount();

  return {
    ready: true, // wagmi is always ready once mounted
    dripWallet: isConnected
      ? {
          address,
          connectorType: connector?.id || 'unknown',
          isSmartWallet: isSmartWallet(connector?.id),
        }
      : null,
  };
};
