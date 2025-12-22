/**
 * Client-side only Wagmi configuration with connectors.
 * This file should NOT be imported by server-side code or Edge runtime routes
 * as the connectors use dynamic code evaluation which is not allowed in Edge runtime.
 */
import { createConfig } from 'wagmi';
import { walletConnect, coinbaseWallet, injected } from 'wagmi/connectors';
import { unicornConnector } from '@unicorn.eth/autoconnect';
import { base } from 'viem/chains';
import { BASE_RPC_CONFIG } from './ethereum';

export const WAGMI_CONFIG = createConfig({
  chains: BASE_RPC_CONFIG.chains,
  connectors: [
    // Unicorn connector for gasless smart account transactions
    unicornConnector({
      clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
      factoryAddress: process.env.NEXT_PUBLIC_THIRDWEB_FACTORY_ADDRESS!,
      defaultChain: 8453,
    }),
    // WalletConnect for mobile wallets and QR code connection
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
      metadata: {
        name: 'Drip',
        description: 'Coffee rewards for growers and local farms',
        url: 'https://drip.cafe',
        icons: ['https://drip.cafe/favicon.ico'],
      },
    }),
    // Coinbase Wallet with Smart Account support
    coinbaseWallet({
      appName: 'Drip',
      preference: 'smartWalletOnly',
    }),
    // Injected wallets (MetaMask, Brave, etc.)
    injected(),
  ],
  transports: {
    [base.id]: BASE_RPC_CONFIG.transport,
  },
});
