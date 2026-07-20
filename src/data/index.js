/**
 * 数据访问层 (Data Access Layer)
 *
 * 本模块负责从本地 JSON 数据源中读取数据，模拟原追书神器 API 的返回格式。
 * 所有数据源文件位于 src/data/ 目录下，你可以直接编辑对应的 JSON 文件来更新数据。
 *
 * 添加真实数据的方法：
 * 1. 将书籍封面图片放到 public/static/covers/ 目录
 * 2. 将轮播图放到 public/static/banner/ 目录
 * 3. 编辑对应的 JSON 文件填充真实数据
 */

import bannerData from './banner.json'
import booksData from './books.json'
import recommendationsData from './recommendations.json'
import categoriesData from './categories.json'
import rankingsData from './rankings.json'
import chaptersData from './chapters.json'
import chapterContentData from './chapter-content.json'
import commentsData from './comments.json'
import searchData from './search.json'
import atocData from './atoc.json'

// ==================== 辅助函数 ====================

/** 模拟异步延迟，让数据加载显得更自然（可设为0关闭） */
function delay(ms = 100) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/** 包装响应，模拟 axios 返回格式 */
function wrapResponse(data) {
  return { status: 200, data }
}

/**
 * 根据搜索关键词过滤书籍
 * 在实际项目中，你可以在这里实现更复杂的搜索逻辑（比如使用全文索引）
 */
function searchBooks(keyword) {
  const allBooks = Object.values(booksData)
  const kw = keyword.toLowerCase()
  return allBooks.filter(book => {
    return (
      book.title.toLowerCase().includes(kw) ||
      book.author.toLowerCase().includes(kw) ||
      (book.shortIntro && book.shortIntro.toLowerCase().includes(kw)) ||
      (book.cat && book.cat.toLowerCase().includes(kw))
    )
  })
}

// ==================== 对外接口 ====================

/** 获取轮播图/Banner数据 */
export async function getBanner() {
  await delay(50)
  return { data: { data: bannerData } }
}

/** 获取书籍详情（通过书籍ID） */
export async function getBookDetail(bookId) {
  await delay(50)
  const book = booksData[bookId]
  if (book) {
    // 原API返回的数据直接就是书籍对象（不是 { book: {...} }）
    return wrapResponse(book)
  }
  return { status: 404, data: null }
}

/** 获取同类书籍推荐 */
export async function getBookRecommend(bookId) {
  await delay(50)
  // 返回同一分类下的其他书籍作为推荐
  const book = booksData[bookId]
  const allBooks = Object.values(booksData)
  let recommendBooks = []
  if (book && book.cat) {
    recommendBooks = allBooks.filter(b => b.cat === book.cat && b._id !== bookId)
  }
  if (recommendBooks.length === 0) {
    // 如果没有同类书籍，返回除自身外的所有书籍
    recommendBooks = allBooks.filter(b => b._id !== bookId)
  }
  // 返回格式符合组件期望: { _id, title, cover }
  const books = recommendBooks.slice(0, 6).map(b => ({
    _id: b._id,
    title: b.title,
    cover: b.cover
  }))
  return wrapResponse({ books })
}

/** 获取首页推荐分类节点的书籍列表 */
export async function getRecommendBooks(nodeId) {
  await delay(50)
  const node = recommendationsData.nodes[nodeId]
  if (node) {
    return wrapResponse({ book: node.books })
  }
  // 如果找不到该节点，返回空数组
  return wrapResponse({ book: [] })
}

/** 获取推荐节点分页书籍列表（用于"加载更多"和List.vue） */
export async function getRecommendBookList(nodeId, st = 1, size = 10) {
  await delay(50)
  const node = recommendationsData.nodes[nodeId]
  if (node) {
    const start = (st - 1) * size
    const books = node.books.slice(start, start + size)
    return wrapResponse({ books })
  }
  return wrapResponse({ books: [] })
}

/** 获取分类统计信息（男生/女生/出版 三大类） */
export async function getCategoryStats() {
  await delay(50)
  return wrapResponse(categoriesData.statistics)
}

/** 获取分类列表（带子分类） */
export async function getCategoryList() {
  await delay(50)
  return { data: categoriesData.clyList }
}

/** 根据分类筛选书籍 */
export async function getBooksByCategory(gender, type, major, minor = '', start = 0, limit = 20) {
  await delay(100)
  const allBooks = Object.values(booksData)
  let filtered = allBooks.filter(book => {
    const matchMajor = book.majorCate === major || (major && book.cat === major)
    const matchMinor = !minor || book.minorCate === minor
    return matchMajor && matchMinor
  })

  // 按不同类型排序
  if (type === 'new') {
    filtered.sort((a, b) => new Date(b.updated) - new Date(a.updated))
  } else if (type === 'reputation') {
    filtered.sort((a, b) => b.retentionRatio - a.retentionRatio)
  } else if (type === 'over') {
    filtered = filtered.filter(b => !b.isSerial)
  } else {
    // 'hot' - 按关注人数排序
    filtered.sort((a, b) => b.latelyFollower - a.latelyFollower)
  }

  const books = filtered.slice(start, start + limit)
  return { data: { ok: true, books } }
}

/** 获取排行榜列表（男生/女生） */
export async function getRanking() {
  await delay(50)
  return { data: { ok: true, male: rankingsData.male, female: rankingsData.female } }
}

/** 获取某个排行榜中的书籍 */
export async function getRankingBooks(rankId) {
  await delay(50)
  const books = rankingsData.rankingBooks[rankId] || []
  return { data: { ranking: { books } } }
}

/** 获取书籍概要信息（用于目录页获取书籍 _id） */
export async function getBookSummary(bookId) {
  await delay(50)
  const book = booksData[bookId]
  if (book) {
    // 原API返回格式: { data: [{ _id, ... }] }
    return { data: [book] }
  }
  return { data: [] }
}

/** 获取章节目录（通过书源ID） */
export async function getChapterList(sourceId) {
  await delay(80)
  const chapterData = chaptersData[sourceId]
  if (chapterData) {
    return { data: { _id: chapterData._id, chapters: chapterData.chapters } }
  }
  return { data: { _id: sourceId, chapters: [] } }
}

/** 获取章节正文内容 */
export async function getChapterContent(encodedLink) {
  await delay(100)
  // encodedLink 可能是 URL 编码过的，尝试解码后匹配
  let link = encodedLink
  try {
    link = decodeURIComponent(encodedLink)
  } catch (e) {
    link = encodedLink
  }
  const contentData = chapterContentData[link]
  if (contentData) {
    return wrapResponse(contentData)
  }
  // 返回一个默认的空章节，避免组件崩溃
  return {
    status: 200,
    data: {
      chapter: {
        title: '章节数据未找到',
        isVip: false,
        cpContent: '该章节的数据尚未添加。请在 src/data/chapter-content.json 中补充此章节的内容数据。'
      }
    }
  }
}

/** 搜索书籍 */
export async function searchBook(keyword) {
  await delay(100)
  // 返回格式包含 keywords（自动建议）和 books（搜索结果）
  const matched = searchBooks(keyword)
  const keywords = matched.slice(0, 10).map(b => ({
    id: b._id,
    _id: b._id,
    title: b.title,
    author: b.author,
    shortIntro: b.shortIntro,
    cover: b.cover,
    isSerial: b.isSerial,
    majorCate: b.majorCate,
    minorCate: b.minorCate,
    latelyFollower: b.latelyFollower,
    wordCount: b.wordCount,
    retentionRatio: b.retentionRatio,
    cat: b.cat
  }))
  return { data: { keywords, books: keywords } }
}

/** 获取换源列表（同一本书的备用书源） */
export async function getAtocList(bookId) {
  await delay(50)
  const sources = atocData[bookId]
  if (sources) {
    return { data: sources }
  }
  // 如果没有备用源，返回一个默认源（使用约定的格式）
  const defaultSourceId = `source_${bookId}`
  return {
    data: [
      { _id: defaultSourceId, name: '默认源', lastChapter: '数据加载中...' }
    ]
  }
}

/** 获取书籍评论 */
export async function getBookComments(bookId, limit = 5) {
  await delay(80)
  const reviews = commentsData[bookId] || []
  return wrapResponse({ reviews: reviews.slice(0, limit) })
}

/** 获取首页推荐分类的书籍（bootd, 用于sort.vue的旧接口） */
export async function getRecommendPageBooks(nodeId) {
  await delay(50)
  const node = recommendationsData.nodes[nodeId]
  if (node) {
    const data = node.books.map(item => ({ book: item }))
    return { data: { ok: true, data } }
  }
  return { data: { ok: true, data: [] } }
}
