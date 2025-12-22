import {
  getOrder,
  GetOrderParams,
  getProduct,
  GetProductParams,
  getStoreProducts,
  GetStoreProductsParams,
  getStores,
  GetStoresParams,
  payProducts,
  PayProductsParams,
  ProductCart,
  updateDynamicProducts,
  UpdateDynamicProductsParams,
} from '@slicekit/core';
import { BASE_RPC_CONFIG } from '../ethereum';
import { WAGMI_CONFIG } from '../wagmi-config';
import { axiosFetcher } from '../utils';
import { createConfig } from '@wagmi/core';
import { base } from 'viem/chains';
import { getSliceSubgraphApiKey } from '../constants';
import { BaseEffectError } from '../effect';

export const SLICE_CART_LOCAL_STORAGE_KEY = 'cart';

export class SliceKitError extends BaseEffectError {
  readonly _tag = 'SliceKitError';
}

/**
 * Simplified wagmi config for slicekit operations.
 * Slicekit's type system doesn't handle complex connector types well,
 * so we create a minimal config for read-only operations.
 */
export const SLICE_WAGMI_CONFIG = createConfig({
  chains: [base],
  transports: {
    [base.id]: BASE_RPC_CONFIG.transport,
  },
});

/**
 * @dev the address to approve USDC for to spend across slice stores
 */
export const SLICE_ENTRYPOINT_ADDRESS =
  '0xb9d5B99d5D0fA04dD7eb2b0CD7753317C2ea1a84';

export const sliceKit = {
  wagmiConfig: WAGMI_CONFIG,
  getStores: (params: GetStoresParams) => getStores(params),
  getStoreProducts: (params: GetStoreProductsParams) => {
    return getStoreProducts(SLICE_WAGMI_CONFIG, {
      ...params,
      chainId: 8453,
      dynamicPricing: true,
      thegraphApiKey: getSliceSubgraphApiKey(),
    });
  },
  getStoreProducts_proxied: (params: GetStoreProductsParams) =>
    axiosFetcher<{ cartProducts: ProductCart[]; storeClosed: boolean }>(
      `/api/slice/get-store-products`,
      { data: params, method: 'POST' },
    ),
  /**
   * @returns all products that come from this query, both price and basePrice are the same
   */
  updateDynamicProducts: (params: UpdateDynamicProductsParams) =>
    updateDynamicProducts(SLICE_WAGMI_CONFIG, params),
  getProduct: (params: GetProductParams) =>
    getProduct(SLICE_WAGMI_CONFIG, params),
  getOrder: (params: GetOrderParams) => getOrder(params),
  payProducts: async (params: PayProductsParams) => {
    // Use the main WAGMI_CONFIG for payments (needs connected wallet)
    return payProducts(WAGMI_CONFIG as any, params);
  },
};
