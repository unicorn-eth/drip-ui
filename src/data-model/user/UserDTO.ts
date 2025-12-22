import { generateUUID } from '@/lib/utils';
import { User, UserId, WalletConnectorType } from './UserType';

export const mapToUserId = (derivation?: string): User['id'] =>
  UserId(generateUUID(derivation));

export const mapToUser = ({
  wallet,
}: {
  wallet: NonNullable<User['wallet']>;
}): User => ({
  id: mapToUserId(wallet.address),
  createdAt: new Date(),
  wallet,
});

/**
 * Creates a User from a wallet address and connector type
 */
export const mapWalletToUser = (
  address: `0x${string}`,
  connectorType: WalletConnectorType = 'unknown',
): User => ({
  id: mapToUserId(address),
  createdAt: new Date(),
  wallet: {
    __type: connectorType,
    address,
  },
});
