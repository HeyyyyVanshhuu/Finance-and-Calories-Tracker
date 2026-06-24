import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// ── Transactions ─────────────────────────────────
export const getTransactions = (params) => api.get('/transactions/', { params })
export const createTransaction = (data) => api.post('/transactions/', data)
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`)
export const getCategories = () => api.get('/transactions/categories')

// ── Finance Summary ──────────────────────────────
export const getSummary = (params) => api.get('/summary/', { params })
export const getCategoryBreakdown = (params) => api.get('/summary/by-category', { params })
export const getMonthly = (params) => api.get('/summary/monthly', { params })

// ── Calories ─────────────────────────────────────
export const getCalories = (params) => api.get('/calories/', { params })
export const addCalorie = (data) => api.post('/calories/', data)
export const deleteCalorie = (id) => api.delete(`/calories/${id}`)
export const getCalorieSummary = (params) => api.get('/calories/summary', { params })
export const getCalorieWeekly = () => api.get('/calories/weekly')
