module.exports = {
  baseUrl: './',
  lintOnSave: false,
  devServer: {
    disableHostCheck: true,
    // 代理已移除 — 项目现在使用 src/data/ 下的本地 JSON 数据源
    // 如需对接后端API，在此处重新配置 proxy
  }
}
