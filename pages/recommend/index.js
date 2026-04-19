const { request } = require('../../utils/api');

Page({
  data: {
    loading: false,
    items: [],
  },

  onShow() {
    this.syncTabBar();

    if (!wx.getStorageSync('token')) {
      wx.reLaunch({
        url: '/pages/auth/login',
      });
      return;
    }

    if (!this.loadedOnce) {
      this.loadRecommendations();
    }
  },

  loadRecommendations() {
    if (this.data.loading) {
      return;
    }

    this.setData({
      loading: true,
    });

    request('GET', '/auth/me')
      .then((user) => {
        wx.setStorageSync('user', user);

        return request('GET', `/recommend/${user.id}`, {
          limit: 10,
          max_budget: user.default_budget_limit || undefined,
          category: user.preferred_categories && user.preferred_categories.length
            ? user.preferred_categories[0]
            : undefined,
          dietary_requirements: user.dietary_requirements || [],
        });
      })
      .then((res) => {
        this.loadedOnce = true;
        this.setData({
          items: res.items || [],
        });
      })
      .catch((err) => {
        wx.showToast({
          title: err.message,
          icon: 'error',
        });
      })
      .finally(() => {
        this.setData({
          loading: false,
        });
      });
  },

  refreshRecommendations() {
    this.loadRecommendations();
  },

  goDishDetail(e) {
    const { id } = e.currentTarget.dataset;

    wx.navigateTo({
      url: `/pages/dish/detail?dishId=${id}`,
    });
  },

  syncTabBar() {
    if (typeof this.getTabBar !== 'function') {
      return;
    }

    const tabBar = this.getTabBar();

    if (tabBar && typeof tabBar.setSelected === 'function') {
      tabBar.setSelected('/pages/recommend/index');
    }
  },
});
