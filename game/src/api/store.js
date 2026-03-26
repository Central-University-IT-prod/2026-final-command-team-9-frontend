import http from './http'

/**
 * GET /store/wallet
 * @returns {Promise<{ user_id: string, shards: number }>} WalletBalance
 */
export async function fetchWallet() {
  const { data } = await http.get('/store/wallet')
  return data
}

/**
 * GET /store/items
 * @param {{ type?: string, available_only?: boolean, page?: number, per_page?: number }} params
 * @returns {Promise<{ items: StoreItemOut[], total: number, page: number, per_page: number }>} StoreItemListResponse
 */
export async function fetchStoreItems(params = {}) {
  const { type, available_only, page, per_page } = params
  const { data } = await http.get('/store/items', {
    params: {
      ...(type ? { type } : {}),
      ...(available_only !== undefined ? { available_only } : {}),
      ...(page ? { page } : {}),
      ...(per_page ? { per_page } : {}),
    },
  })
  return data
}

export async function fetchStoreItem(storeItemId) {
  const { data } = await http.get(`/store/items/${storeItemId}`)
  return data
}

/**
 * POST /store/purchase
 * @param {string} storeItemId - StoreItemOut.id (pattern itm_*)
 * @param {number} quantity
 * @returns {Promise<{ purchase: StorePurchaseOut, wallet: WalletBalance }>} PurchaseResponse
 */
export async function purchaseItem(storeItemId, quantity = 1) {
  const { data } = await http.post('/store/purchase', {
    store_item_id: storeItemId,
    quantity,
  })
  return data
}

export async function fetchPurchaseHistory(params = {}) {
  const { page, per_page } = params
  const { data } = await http.get('/store/purchases', {
    params: {
      ...(page ? { page } : {}),
      ...(per_page ? { per_page } : {}),
    },
  })
  return data
}

export async function equipItem(payload) {
  const { data } = await http.post('/store/equip', payload)
  return data
}

