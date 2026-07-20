/**
 * API 服务层
 *
 * 所有数据请求通过本模块统一管理。
 * 数据源来自 src/data/ 目录下的本地 JSON 文件，不再依赖外部追书神器 API。
 *
 * 要更新数据：
 * 1. 编辑 src/data/ 目录下对应的 JSON 文件
 * 2. 将封面图片放入 public/static/covers/
 * 3. 将轮播图放入 public/static/banner/
 *
 * 如果后续需要切换回远程 API，只需将下面的 import 改为 axios 请求即可，
 * 函数签名和返回格式保持一致。
 */

import {
  getBanner as fetchBanner,
  getBookDetail,
  getBookRecommend,
  getRecommendBooks,
  getRecommendBookList,
  getCategoryStats,
  getCategoryList,
  getBooksByCategory,
  getRanking,
  getRankingBooks,
  getBookSummary,
  getChapterList,
  getChapterContent,
  searchBook,
  getAtocList,
  getBookComments,
  getRecommendPageBooks,
} from '../../data/index.js'

// ==================== 与原 API 接口一一对应的函数 ====================

/** 获取书籍概要信息（目录页使用） */
export function book(id) {
  return getBookSummary(id)
}

/** 获取章节目录列表 */
export function bookCatalogue(id) {
  return getChapterList(id)
}

/** 获取章节正文内容 */
export function bookContent(link) {
  return getChapterContent(link)
}

/** 获取首页推荐分类下的书籍（旧接口，sort.vue使用） */
export function bootd(id) {
  return getRecommendPageBooks(id)
}

/** 获取首页推荐分类的分页书籍列表 */
export function bookList(id, st = 1, size = 10) {
  return getRecommendBookList(id, st, size)
}

/** 获取书籍详情 */
export function books(id) {
  return getBookDetail(id)
}

/** 获取同类书籍推荐 */
export function bookRecommend(id) {
  return getBookRecommend(id)
}

/** 获取分类统计信息 */
export function bookCly() {
  return getCategoryStats()
}

/** 根据分类筛选书籍 */
export function bookClyInfo(gender, type, major, minor, start, limit) {
  return getBooksByCategory(gender, type, major, minor, start, limit)
}

/** 获取分类列表（带子分类） */
export function bookClyList() {
  return getCategoryList()
}

/** 获取排行榜列表 */
export function bookRank() {
  return getRanking()
}

/** 获取某个排行榜中的书籍 */
export function bookRanks(id) {
  return getRankingBooks(id)
}

/** 搜索书籍 */
export function bookSearch(key) {
  return searchBook(key)
}

/** 获取换源列表 */
export function bookHy(id) {
  return getAtocList(id)
}

/** 获取轮播图 */
export function getBanner() {
  return fetchBanner()
}

/** 获取书籍列表（首页推荐分类） */
export function getBookList(data) {
  return getRecommendBooks(data.node)
}

/** 获取书籍评论 */
export function bookComment(data) {
  return getBookComments(data.book, data.limit)
}
