import client from './client'

export const search      = (params)         => client.get('/search/', { params })
export const suggestions = (q, limit = 8)   => client.get('/search/suggestions', { params: { q, limit } })
