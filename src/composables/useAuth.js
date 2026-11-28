import { ref, reactive } from 'vue'
import { createClient } from '@supabase/supabase-js'
import { SEED_USERS, SEED_KYC_APPLICATIONS } from '@/data/seedData'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://zdwhdoazubrchboeyllh.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tSl14p9Whn2fMYHaRA7unw_rYfiXpqX'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

const USERS_KEY = 'rentall_users_v2'
const SESSION_KEY = 'rentall_session_v2'
const KYC_KEY = 'rentall_kyc_v2'

const initStore = (key, seed) => {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(key, JSON.stringify(seed))
  return JSON.parse(JSON.stringify(seed))
}

const getStoredUsers = () => initStore(USERS_KEY, SEED_USERS)
const saveStoredUsers = (list) => localStorage.setItem(USERS_KEY, JSON.stringify(list))

const getStoredKyc = () => initStore(KYC_KEY, SEED_KYC_APPLICATIONS)
const saveStoredKyc = (list) => localStorage.setItem(KYC_KEY, JSON.stringify(list))

const isAuthenticated = ref(false)
const user = reactive({
  id: '',
  name: '',
  firstName: '',
  lastName: '',
  storeName: '',
  username: '',
  email: '',
  role: 'user',
  kycStatus: 'unverified',
  idCardLast4: '',
  phone: '',
  address: '',
  avatar: '',
  rentalCount: 0,
  rating: 5.0,
})

const hydrateUser = (record) => {
  if (!record) {
    isAuthenticated.value = false
    Object.assign(user, {
      id: '',
      name: '',
      firstName: '',
      lastName: '',
      storeName: '',
      username: '',
      email: '',
      role: 'user',
      kycStatus: 'unverified',
      idCardLast4: '',
      phone: '',
      address: '',
      avatar: '',
      rentalCount: 0,
      rating: 5.0,
    })
    return
  }
  isAuthenticated.value = true
  user.id = record.id
  user.email = record.email
  user.username = record.username
  user.firstName = record.first_name || ''
  user.lastName = record.last_name || ''
  user.storeName = record.store_name || ''
  user.name = record.first_name ? `${record.first_name} ${record.last_name || ''}`.trim() : record.username
  user.role = record.role || 'user'
  user.kycStatus = record.kyc_status || 'unverified'
  user.idCardLast4 = record.id_card_last4 || ''
  user.phone = record.phone || ''
  user.address = record.address || ''
  user.avatar =
    record.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0F2942&color=fff&bold=true`
  user.rentalCount = record.rental_count || 0
  user.rating = record.rating || 5.0
}

// Restore local session immediately on module load
const restoreSession = () => {
  try {
    const savedId = localStorage.getItem(SESSION_KEY)
    if (!savedId) return
    const found = getStoredUsers().find((u) => u.id === savedId && !u.is_suspended)
    if (found) hydrateUser(found)
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}
restoreSession()

export function getActiveSessionUser() {
  restoreSession()
  return isAuthenticated.value ? { ...user } : null
}

export function useAuth() {
  const syncCurrentUser = () => {
    if (!user.id) return
    const found = getStoredUsers().find((u) => u.id === user.id)
    if (found) hydrateUser(found)
  }

  const registerUser = async (userData) => {
    const cleanUsername = (userData.username || '').trim().toLowerCase()
    const cleanEmail = (userData.email || '').trim().toLowerCase()

    if (!cleanUsername || cleanUsername.includes('@')) {
      throw new Error('ชื่อผู้ใช้งาน (Username) ห้ามว่างและห้ามมีเครื่องหมาย @')
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('กรุณากรอกอีเมลให้ถูกต้อง')
    }
    if (!userData.password || userData.password.length < 6) {
      throw new Error('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร')
    }

    const users = getStoredUsers()
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('อีเมลนี้ถูกใช้งานในระบบแล้ว')
    }
    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      throw new Error('ชื่อผู้ใช้งาน (Username) นี้ถูกใช้งานแล้ว')
    }

    const fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || cleanUsername
    const newRecord = {
      id: `usr-${Date.now()}`,
      username: cleanUsername,
      email: cleanEmail,
      password: userData.password,
      first_name: (userData.firstName || '').trim(),
      last_name: (userData.lastName || '').trim(),
      store_name: '',
      role: 'user',
      kyc_status: 'unverified',
      id_card_last4: '',
      phone: (userData.phone || '').trim(),
      address: '',
      avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=0F2942&color=fff&bold=true`,
      rental_count: 0,
      rating: 5.0,
      is_suspended: false,
      created_at: new Date().toISOString(),
    }

    users.unshift(newRecord)
    saveStoredUsers(users)
    localStorage.setItem(SESSION_KEY, newRecord.id)
    hydrateUser(newRecord)
    return { user: newRecord }
  }

  const login = async ({ identifier, password }) => {
    const key = (identifier || '').trim().toLowerCase()
    if (!key || !password) throw new Error('กรุณากรอกอีเมล/ชื่อผู้ใช้งาน และรหัสผ่าน')

    const users = getStoredUsers()
    const found = users.find(
      (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
    )
    if (!found) throw new Error('ไม่พบบัญชีผู้ใช้งานนี้ในระบบ')
    if (found.is_suspended) throw new Error('บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ')
    if (found.password !== password) throw new Error('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง')

    localStorage.setItem(SESSION_KEY, found.id)
    hydrateUser(found)
    return { user: found }
  }

  const loginAsDemo = async (preset = 'renter') => {
    const map = {
      admin: 'usr-admin-001',
      lender: 'usr-lender-001',
      renter: 'usr-renter-001',
      member: 'usr-member-002',
    }
    const targetId = map[preset] || map.renter
    const found = getStoredUsers().find((u) => u.id === targetId)
    if (!found) throw new Error('ไม่พบบัญชีทดสอบ')
    localStorage.setItem(SESSION_KEY, found.id)
    hydrateUser(found)
    return { user: found }
  }

  const loginWithProvider = async (provider) => {
    const users = getStoredUsers()
    const demoEmail = `${provider}.demo@rentall.th`
    let found = users.find((u) => u.email === demoEmail)
    if (!found) {
      found = {
        id: `usr-${provider}-${Date.now()}`,
        username: `${provider}_user`,
        email: demoEmail,
        password: `${provider}1234`,
        first_name: provider === 'google' ? 'กิตติ' : 'ภาณุ',
        last_name: provider === 'google' ? 'กูเกิล' : 'เฟซบุ๊ก',
        store_name: '',
        role: 'user',
        kyc_status: 'unverified',
        id_card_last4: '',
        phone: '',
        address: '',
        avatar_url: `https://ui-avatars.com/api/?name=${provider}+User&background=0D9488&color=fff&bold=true`,
        rental_count: 0,
        rating: 5.0,
        is_suspended: false,
        created_at: new Date().toISOString(),
      }
      users.unshift(found)
      saveStoredUsers(users)
    }
    localStorage.setItem(SESSION_KEY, found.id)
    hydrateUser(found)
    return { user: found }
  }

  const logout = async () => {
    localStorage.removeItem(SESSION_KEY)
    hydrateUser(null)
  }

  const updateProfile = async (updates) => {
    if (!user.id) throw new Error('กรุณาเข้าสู่ระบบก่อน')
    const users = getStoredUsers()
    const idx = users.findIndex((u) => u.id === user.id)
    if (idx === -1) throw new Error('ไม่พบข้อมูลผู้ใช้งาน')

    users[idx] = {
      ...users[idx],
      first_name: updates.firstName ?? users[idx].first_name,
      last_name: updates.lastName ?? users[idx].last_name,
      phone: updates.phone ?? users[idx].phone,
      address: updates.address ?? users[idx].address,
      store_name: updates.storeName ?? users[idx].store_name,
    }
    saveStoredUsers(users)
    hydrateUser(users[idx])
  }

  const setRole = async (newRole) => {
    if (!user.id) throw new Error('กรุณาเข้าสู่ระบบก่อน')
    await updateUserRole(user.id, newRole)
  }

  // Self-verification for General Users to become Verified Renters
  const submitRenterKyc = async (payload) => {
    if (!user.id) throw new Error('กรุณาเข้าสู่ระบบก่อน')
    const users = getStoredUsers()
    const idx = users.findIndex((u) => u.id === user.id)
    if (idx === -1) throw new Error('ไม่พบข้อมูลผู้ใช้')

    const cleanId = (payload.idCard || '').replace(/\D/g, '')
    if (cleanId.length !== 13) throw new Error('เลขบัตรประจำตัวประชาชนต้องมี 13 หลัก')

    const masked = `${cleanId[0]}-${cleanId.slice(1, 5)}-XXXXX-${cleanId.slice(10, 12)}-${cleanId[12]}`
    const apps = getStoredKyc()
    const nextStatus = payload.instantApprove ? 'verified' : 'pending'

    const appRecord = {
      id: `kyc-${Date.now()}`,
      user_id: user.id,
      user_name: `${payload.firstName} ${payload.lastName}`.trim(),
      user_email: user.email,
      application_type: 'renter_kyc',
      full_name: `${payload.firstName} ${payload.lastName}`.trim(),
      phone: payload.phone,
      id_card_masked: masked,
      address: payload.address,
      store_name: '',
      bank_info: '',
      documents: payload.documents || ['บัตรประชาชน (ด้านหน้า)', 'ภาพถ่ายคู่บัตรประชาชน'],
      status: payload.instantApprove ? 'approved' : 'pending',
      submitted_at: new Date().toISOString(),
    }
    apps.unshift(appRecord)
    saveStoredKyc(apps)

    users[idx] = {
      ...users[idx],
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone,
      address: payload.address,
      id_card_last4: cleanId.slice(-4),
      kyc_status: nextStatus,
    }
    saveStoredUsers(users)
    hydrateUser(users[idx])
    return appRecord
  }

  // Application to become a Lender (Store Owner)
  const submitLenderApplication = async (payload) => {
    if (!user.id) throw new Error('กรุณาเข้าสู่ระบบก่อน')
    const users = getStoredUsers()
    const idx = users.findIndex((u) => u.id === user.id)
    if (idx === -1) throw new Error('ไม่พบข้อมูลผู้ใช้')

    const cleanId = (payload.idCard || '').replace(/\D/g, '')
    if (cleanId.length !== 13) throw new Error('เลขบัตรประจำตัวประชาชนต้องมี 13 หลัก')

    const masked = `${cleanId[0]}-${cleanId.slice(1, 5)}-XXXXX-${cleanId.slice(10, 12)}-${cleanId[12]}`
    const apps = getStoredKyc()
    const appRecord = {
      id: `lkyc-${Date.now()}`,
      user_id: user.id,
      user_name: `${payload.firstName} ${payload.lastName}`.trim(),
      user_email: payload.email || user.email,
      application_type: 'lender_kyc',
      full_name: `${payload.firstName} ${payload.lastName}`.trim(),
      phone: payload.phone,
      id_card_masked: masked,
      address: payload.address,
      store_name: payload.storeName,
      store_type: payload.storeType,
      bank_info: `${payload.bankName.toUpperCase()} • ${payload.bankAccountNo} (${payload.bankAccountName})`,
      documents: ['บัตรประชาชน (ด้านหน้า)', 'รูปเซลฟี่คู่บัตรประชาชน', 'สำเนาหน้าสมุดบัญชีธนาคาร'],
      status: payload.instantApprove ? 'approved' : 'pending',
      submitted_at: new Date().toISOString(),
    }
    apps.unshift(appRecord)
    saveStoredKyc(apps)

    users[idx] = {
      ...users[idx],
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone,
      address: payload.address,
      store_name: payload.storeName,
      id_card_last4: cleanId.slice(-4),
      kyc_status: payload.instantApprove ? 'verified' : 'pending',
      role: payload.instantApprove ? 'lender' : users[idx].role,
    }
    saveStoredUsers(users)
    hydrateUser(users[idx])
    return appRecord
  }

  // Admin methods
  const getAllUsers = async () => getStoredUsers()

  const updateUserRole = async (userId, newRole) => {
    const users = getStoredUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) throw new Error('ไม่พบผู้ใช้งาน')
    users[idx].role = newRole
    saveStoredUsers(users)
    if (user.id === userId) hydrateUser(users[idx])
    return users[idx]
  }

  const toggleUserSuspend = async (userId) => {
    const users = getStoredUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) throw new Error('ไม่พบผู้ใช้งาน')
    users[idx].is_suspended = !users[idx].is_suspended
    saveStoredUsers(users)
    return users[idx]
  }

  const getKycApplications = async () => getStoredKyc()

  const reviewKycApplication = async (appId, decision, note = '') => {
    const apps = getStoredKyc()
    const appIdx = apps.findIndex((a) => a.id === appId)
    if (appIdx === -1) throw new Error('ไม่พบคำขอนี้')

    apps[appIdx].status = decision // 'approved' | 'rejected'
    apps[appIdx].review_note = note
    apps[appIdx].reviewed_at = new Date().toISOString()
    saveStoredKyc(apps)

    const users = getStoredUsers()
    const uIdx = users.findIndex((u) => u.id === apps[appIdx].user_id)
    if (uIdx !== -1) {
      if (decision === 'approved') {
        users[uIdx].kyc_status = 'verified'
        if (apps[appIdx].application_type === 'lender_kyc') {
          users[uIdx].role = 'lender'
          users[uIdx].store_name = apps[appIdx].store_name || users[uIdx].store_name
        }
      } else {
        users[uIdx].kyc_status = 'rejected'
      }
      saveStoredUsers(users)
      if (user.id === users[uIdx].id) hydrateUser(users[uIdx])
    }
    return apps[appIdx]
  }

  return {
    isAuthenticated,
    user,
    syncCurrentUser,
    registerUser,
    login,
    loginAsDemo,
    loginWithProvider,
    logout,
    updateProfile,
    setRole,
    submitRenterKyc,
    submitLenderApplication,
    getAllUsers,
    updateUserRole,
    toggleUserSuspend,
    getKycApplications,
    reviewKycApplication,
  }
}