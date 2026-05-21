import client from './client'

export const getArticleRating = (articleId)         => client.get(`/ratings/articles/${articleId}`)
export const rateArticle      = (articleId, score)  => client.post(`/ratings/articles/${articleId}`, { score })
export const removeRating     = (articleId)         => client.delete(`/ratings/articles/${articleId}`)
