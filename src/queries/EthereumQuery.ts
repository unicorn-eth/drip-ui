import { USDC } from '@/data-model/_common/currency/USDC';
import { DRIP_INSTANCE, USDC_INSTANCE } from '@/lib/ethereum';
import { err } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { useAccount, useWalletClient } from 'wagmi';
import { Address, formatUnits, WalletClient } from 'viem';
import { base } from 'viem/chains';

/**
 * Returns the user's preferred wallet info
 * Uses wagmi's useAccount hook under the hood
 */
export const usePreferredWallet = ():
  | {
      ready: false;
      wallet: null;
    }
  | {
      ready: true;
      wallet: {
        address: Address;
        connectorType: string;
      };
    } => {
  const { address, isConnected, connector } = useAccount();

  if (!isConnected || !address) return { ready: false, wallet: null };
  return {
    ready: true,
    wallet: {
      address: address as Address,
      connectorType: connector?.id || 'unknown',
    },
  };
};

/**
 * Returns the wagmi wallet client for signing transactions
 */
export const usePreferredWalletClient = ():
  | {
      ready: false;
      client: null;
    }
  | {
      ready: true;
      client: WalletClient;
    } => {
  const { data: walletClient, isSuccess } = useWalletClient({
    chainId: base.id,
  });

  if (!isSuccess || !walletClient) return { ready: false, client: null };
  return { ready: true, client: walletClient };
};

/**
 * Returns the connected wallet address
 */
export const usePreferredWalletAddress = (): Address | null => {
  const { address, isConnected } = useAccount();

  if (!isConnected || !address) return null;
  return address as Address;
};

export const useUSDCBalance = ({
  pollingInterval,
}: {
  pollingInterval?: number;
} = {}) => {
  const wallet = usePreferredWalletAddress();

  return useQuery({
    queryKey: ['usdc-balance', wallet],
    queryFn: async () =>
      wallet
        ? await USDC_INSTANCE.read
            .balanceOf([wallet])
            .then(balance => USDC.fromWei(balance))
        : err('Address is required'),
    enabled: !!wallet,
    refetchInterval: pollingInterval,
  });
};

export const useDripBalance = ({
  pollingInterval,
}: {
  pollingInterval?: number;
} = {}) => {
  const wallet = usePreferredWalletAddress();

  return useQuery({
    queryKey: ['drip-balance', wallet],
    queryFn: async () => {
      if (!wallet) return err('Wallet is required');

      const balance = await DRIP_INSTANCE.read.balanceOf([wallet]);

      // Assuming 18 decimals for DRIP token
      return formatUnits(balance, 18);
    },
    enabled: !!wallet,
    refetchInterval: pollingInterval,
  });
};

export const useUSDCAllowance = ({
  spender,
  pollingInterval,
}: {
  spender?: Address;
  pollingInterval?: number;
}) => {
  const preferredWalletAddress = usePreferredWalletAddress();

  return useQuery({
    queryKey: ['usdc-allowance', preferredWalletAddress],
    queryFn: async () =>
      preferredWalletAddress && spender
        ? await USDC_INSTANCE.read
            .allowance([preferredWalletAddress, spender])
            .then(balance => USDC.fromWei(balance))
        : err('Address is required'),
    enabled: !!preferredWalletAddress && !!spender,
    refetchInterval: pollingInterval,
  });
};
