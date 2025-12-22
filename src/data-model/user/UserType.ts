import { UUID } from '@/data-model/_common/type/CommonType';
import { Brand } from 'effect';

export type UserId = UUID & Brand.Brand<'UserId'>;
export const UserId = Brand.nominal<UserId>();

export type WalletConnectorType =
  | 'injected'
  | 'wallet_connect'
  | 'coinbase_wallet'
  | 'unicorn'
  | 'unknown';

export type User = {
  id: UserId;
  wallet?: {
    __type: WalletConnectorType;
    address: `0x${string}`;
  } | null;
  /** iso date string */
  createdAt: Date;
};
