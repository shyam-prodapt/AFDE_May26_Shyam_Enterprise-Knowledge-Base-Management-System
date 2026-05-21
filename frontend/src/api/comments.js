import client from './client'

export const getComments   = (articleId)        => client.get(`/comments/articles/${articleId}`)
export const addComment    = (articleId, data)   => client.post(`/comments/articles/${articleId}`, data)
export const updateComment = (id, data)          => client.put(`/comments/${id}`, data)
export const deleteComment = (id)                => client.delete(`/comments/${id}`)
