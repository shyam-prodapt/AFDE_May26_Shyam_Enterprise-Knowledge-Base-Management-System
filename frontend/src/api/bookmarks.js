import client from './client'

export const getBookmarks   = ()   => client.get('/bookmarks/')
export const addBookmark    = (id) => client.post(`/bookmarks/${id}`)
export const removeBookmark = (id) => client.delete(`/bookmarks/${id}`)
