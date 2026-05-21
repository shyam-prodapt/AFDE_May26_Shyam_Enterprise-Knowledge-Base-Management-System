import client from './client'

export const register = (data) => client.post('/auth/register', data)
export const login    = (data) => client.post('/auth/login', data)
export const refresh  = (refresh_token) => client.post('/auth/refresh', { refresh_token })
export const getMe    = () => client.get('/auth/me')
