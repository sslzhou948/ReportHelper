function safeNavigateBack(fallbackTab = '/pages/home/index', options = {}) {
  wx.navigateBack({
    ...options,
    fail: () => wx.switchTab({ url: fallbackTab })
  });
}

module.exports = {
  safeNavigateBack
};
