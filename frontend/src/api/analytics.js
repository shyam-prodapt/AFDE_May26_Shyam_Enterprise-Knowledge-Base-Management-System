import client from './client'

export const getDashboardStats = ()              => client.get('/analytics/dashboard')
export const getTopArticles    = (limit = 10)    => client.get('/analytics/top-articles', { params: { limit } })
export const getCategoryStats  = ()              => client.get('/analytics/categories')
export const getUserActivity   = (limit = 10)    => client.get('/analytics/user-activity', { params: { limit } })
