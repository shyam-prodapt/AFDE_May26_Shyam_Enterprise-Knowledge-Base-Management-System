import client from './client'

export const getQueue          = (params)       => client.get('/approvals/queue', { params })
export const reviewArticle     = (id, data)     => client.post(`/approvals/${id}/review`, data)
export const getArticleApprovals = (articleId)  => client.get(`/approvals/article/${articleId}`)
