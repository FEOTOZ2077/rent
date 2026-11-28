import { ref } from 'vue'
import { SEED_ITEMS, SEED_USERS } from '@/data/seedData'

const ITEMS_KEY = 'rentall_items_v2'
const USERS_KEY = 'rentall_users_v2'

const getStoredItems = () => {
  try {
    const raw = localStorage.getItem(ITEMS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  localStorage.setItem(ITEMS_KEY, JSON.stringify(SEED_ITEMS))
  return JSON.parse(JSON.stringify(SEED_ITEMS))
}

const saveStoredItems = (list) => localStorage.setItem(ITEMS_KEY, JSON.stringify(list))

const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return SEED_USERS
}

const attachLender = (item) => {
  const users = getStoredUsers()
  const lender = users.find((u) => u.id === item.lender_id)
  return {
    ...item,
    lender: lender
      ? {
          id: lender.id,
          first_name: lender.store_name || lender.first_name || lender.username,
          last_name: lender.last_name || '',
          email: lender.email,
          avatar_url: lender.avatar_url,
          rental_count: lender.rental_count || 0,
          rating: lender.rating || 4.9,
        }
      : {
          first_name: 'ร้านค้า RentAll',
          avatar_url: 'https://ui-avatars.com/api/?name=RentAll&background=0F2942&color=fff',
          rental_count: 10,
          rating: 4.9,
        },
  }
}

export function useItems() {
  const items = ref([])
  const currentItem = ref(null)
  const isLoading = ref(false)

  const fetchItems = async () => {
    isLoading.value = true
    const all = getStoredItems()
    items.value = all.filter((i) => i.is_active).map(attachLender)
    isLoading.value = false
    return items.value
  }

  const fetchAllItems = async () => {
    isLoading.value = true
    items.value = getStoredItems().map(attachLender)
    isLoading.value = false
    return items.value
  }

  const fetchItemById = async (id) => {
    isLoading.value = true
    const found = getStoredItems().find((i) => String(i.id) === String(id))
    currentItem.value = found ? attachLender(found) : null
    isLoading.value = false
    return currentItem.value
  }

  const fetchLenderItems = async (userId) => {
    isLoading.value = true
    items.value = getStoredItems()
      .filter((i) => i.lender_id === userId)
      .map(attachLender)
    isLoading.value = false
    return items.value
  }

  const createItem = async (payload) => {
    const all = getStoredItems()
    const newItem = {
      id: `item-${Date.now()}`,
      lender_id: payload.lender_id,
      title: payload.title,
      description: payload.description || '',
      category: payload.category,
      location: payload.location,
      price_daily: Number(payload.price_daily) || 0,
      price_hourly: Number(payload.price_hourly) || Math.round((Number(payload.price_daily) || 0) / 6),
      deposit: Number(payload.deposit) || 1000,
      rating: 5.0,
      review_count: 0,
      is_active: true,
      images:
        Array.isArray(payload.images) && payload.images.filter(Boolean).length > 0
          ? payload.images.filter(Boolean)
          : ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000'],
      features: payload.features || ['ตรวจสอบสภาพก่อนส่งมอบ', 'สัญญาเช่าดิจิทัลคุ้มครองทั้งสองฝ่าย'],
      created_at: new Date().toISOString(),
    }
    all.unshift(newItem)
    saveStoredItems(all)
    return attachLender(newItem)
  }

  const updateItem = async (id, payload) => {
    const all = getStoredItems()
    const idx = all.findIndex((i) => String(i.id) === String(id))
    if (idx === -1) throw new Error('ไม่พบสินค้าที่ต้องการแก้ไข')
    all[idx] = {
      ...all[idx],
      ...payload,
      price_daily: Number(payload.price_daily ?? all[idx].price_daily),
      price_hourly: Number(payload.price_hourly ?? all[idx].price_hourly),
      deposit: Number(payload.deposit ?? all[idx].deposit),
    }
    saveStoredItems(all)
    return attachLender(all[idx])
  }

  const deleteItem = async (id) => {
    const all = getStoredItems().filter((i) => String(i.id) !== String(id))
    saveStoredItems(all)
  }

  const toggleItemActive = async (id) => {
    const all = getStoredItems()
    const idx = all.findIndex((i) => String(i.id) === String(id))
    if (idx === -1) throw new Error('ไม่พบสินค้า')
    all[idx].is_active = !all[idx].is_active
    saveStoredItems(all)
    return all[idx]
  }

  return {
    items,
    currentItem,
    isLoading,
    fetchItems,
    fetchAllItems,
    fetchItemById,
    fetchLenderItems,
    createItem,
    updateItem,
    deleteItem,
    toggleItemActive,
  }
}