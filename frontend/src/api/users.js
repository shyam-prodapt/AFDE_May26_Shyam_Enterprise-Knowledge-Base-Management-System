import client from './client'

export const getUsers        = (params)     => client.get('/users/', { params })
export const getUser         = (id)         => client.get(`/users/${id}`)
export const updateUser      = (id, data)   => client.put(`/users/${id}`, data)
export const changePassword  = (data)       => client.post('/users/me/change-password', data)
export const resetPassword   = (data)       => client.post('/users/reset-password', data)
export const toggleActive    = (id)         => client.patch(`/users/${id}/toggle-active`)
