import { defineStore } from 'pinia'

export const useNewsStore = defineStore('news', {
  state: () => ({
    articles: JSON.parse(localStorage.getItem('newsArticles') || '[]')
  }),

  getters: {
    getArticleById: (state) => (id) => {
      return state.articles.find(article => article.id === id)
    },
    
    getRecentArticles: (state) => {
      return [...state.articles].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
  },

  actions: {
    saveArticle(article) {
      const existingIndex = this.articles.findIndex(a => a.id === article.id)
      
      if (existingIndex >= 0) {
        // Cập nhật bài viết có sẵn
        this.articles[existingIndex] = {
          ...article,
          updatedAt: new Date().toISOString()
        }
      } else {
        // Tạo bài viết mới
        const newArticle = {
          ...article,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        this.articles.push(newArticle)
      }
      
      this.persistToStorage()
    },

    deleteArticle(id) {
      this.articles = this.articles.filter(article => article.id !== id)
      this.persistToStorage()
    },

    persistToStorage() {
      localStorage.setItem('newsArticles', JSON.stringify(this.articles))
    }
  }
})
