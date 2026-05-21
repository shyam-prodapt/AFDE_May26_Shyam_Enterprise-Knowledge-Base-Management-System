import client from './client'

export const getCategories   = ()          => client.get('/categories/')
export const getCategoryTree = ()          => client.get('/categories/tree')
export const createCategory  = (data)      => client.post('/categories/', data)
export const updateCategory  = (id, data)  => client.put(`/categories/${id}`, data)
export const deleteCategory  = (id)        => client.delete(`/categories/${id}`)
