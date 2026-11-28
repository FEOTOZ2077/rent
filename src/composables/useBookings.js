import { ref } from 'vue'
import { SEED_BOOKINGS, SEED_ITEMS, SEED_USERS } from '@/data/seedData'

const BOOKINGS_KEY = 'rentall_bookings_v2'
const ITEMS_KEY = 'rentall_items_v2'
const USERS_KEY = 'rentall_users_v2'

const getStoredBookings = () => {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(SEED_BOOKINGS))
  return JSON.parse(JSON.stringify(SEED_BOOKINGS))
}

const saveStoredBookings = (list) => localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))

const getStoredItems = () => {
  try {
    const raw = localStorage.getItem(ITEMS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return SEED_ITEMS
}

const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return SEED_USERS
}

const hydrateBooking = (b) => {
  const items = getStoredItems()
  const users = getStoredUsers()
  const item = items.find((i) => String(i.id) === String(b.item_id))
  const lender = item ? users.find((u) => u.id === item.lender_id) : null
  const renter = users.find((u) => u.id === b.renter_id)

  return {
    ...b,
    item: item
      ? {
          id: item.id,
          title: item.title,
          images: item.images,
          category: item.category,
          lender_id: item.lender_id,
          lender: lender
            ? {
                first_name: lender.store_name || lender.first_name,
                avatar_url: lender.avatar_url,
                phone: lender.phone,
              }
            : { first_name: 'ร้านค้า RentAll', avatar_url: '' },
        }
      : {
          id: b.item_id,
          title: b.item_title_fallback || 'สินค้าเช่า',
          images: [b.item_image_fallback || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'],
          lender: { first_name: 'ร้านค้า RentAll', avatar_url: '' },
        },
    renter: renter
      ? {
          id: renter.id,
          first_name: `${renter.first_name || ''} ${renter.last_name || ''}`.trim() || renter.username,
          email: renter.email,
          phone: renter.phone || '-',
        }
      : { first_name: 'ผู้เช่า', email: '-', phone: '-' },
  }
}

export function useBookings() {
  const bookings = ref([])
  const isLoading = ref(false)

  const fetchUserBookings = async (userId) => {
    isLoading.value = true
    bookings.value = getStoredBookings()
      .filter((b) => b.renter_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(hydrateBooking)
    isLoading.value = false
    return bookings.value
  }

  const fetchLenderBookings = async (lenderId) => {
    isLoading.value = true
    const items = getStoredItems()
    const myItemIds = new Set(items.filter((i) => i.lender_id === lenderId).map((i) => String(i.id)))
    bookings.value = getStoredBookings()
      .filter((b) => myItemIds.has(String(b.item_id)))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(hydrateBooking)
    isLoading.value = false
    return bookings.value
  }

  const fetchAllBookings = async () => {
    isLoading.value = true
    bookings.value = getStoredBookings()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(hydrateBooking)
    isLoading.value = false
    return bookings.value
  }

  const createBooking = async (userId, cartData, extra = {}) => {
    const all = getStoredBookings()
    const created = cartData.map((c) => ({
      id: `bkg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      order_id: c.orderId,
      renter_id: userId,
      item_id: c.itemId,
      item_title_fallback: c.itemTitle,
      item_image_fallback: c.itemImage,
      mode: c.mode,
      duration: c.duration,
      start_date: c.startDateISO || new Date().toISOString(),
      end_date: c.endDateISO || new Date().toISOString(),
      net_price: Number(c.netPrice || c.totalPrice || 0),
      deposit: Number(c.deposit || 1000),
      payment_method: extra.paymentMethod || 'promptpay',
      delivery_address: extra.address || '',
      delivery_note: extra.note || '',
      status: 'active',
      is_reviewed: false,
      created_at: new Date().toISOString(),
    }))
    saveStoredBookings([...created, ...all])
    return created.map(hydrateBooking)
  }

  const updateStatus = async (bookingId, status) => {
    const all = getStoredBookings()
    const idx = all.findIndex((b) => String(b.id) === String(bookingId))
    if (idx === -1) throw new Error('ไม่พบรายการสัญญาเช่า')
    all[idx].status = status
    saveStoredBookings(all)
    return hydrateBooking(all[idx])
  }

  const submitReview = async (bookingId, { rating, comment }) => {
    const all = getStoredBookings()
    const idx = all.findIndex((b) => String(b.id) === String(bookingId))
    if (idx === -1) throw new Error('ไม่พบรายการสัญญาเช่า')
    all[idx].is_reviewed = true
    all[idx].review_rating = rating
    all[idx].review_comment = comment
    saveStoredBookings(all)
    return hydrateBooking(all[idx])
  }

  return {
    bookings,
    isLoading,
    fetchUserBookings,
    fetchLenderBookings,
    fetchAllBookings,
    createBooking,
    updateStatus,
    submitReview,
  }
}