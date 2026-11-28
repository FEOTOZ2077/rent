import { ref, computed } from 'vue'

const CART_KEY = 'rentall_cart_v2'

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]')
  } catch {
    return []
  }
}

const cartItems = ref(loadCart())

const persist = () => {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems.value))
}

export function useCart() {
  const cartCount = computed(() => cartItems.value.length)

  const addToCart = (order) => {
    cartItems.value = [order, ...cartItems.value]
    persist()
  }

  const removeFromCart = (orderId) => {
    cartItems.value = cartItems.value.filter((item) => item.orderId !== orderId)
    persist()
  }

  const removeMany = (orderIds) => {
    cartItems.value = cartItems.value.filter((item) => !orderIds.includes(item.orderId))
    persist()
  }

  const clearCart = () => {
    cartItems.value = []
    persist()
  }

  return {
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    removeMany,
    clearCart,
  }
}
