const { request } = require('../../utils/api');

function getAvatarText(user) {
  const source = user.nickname || user.email || 'U';
  return source.charAt(0).toUpperCase();
}

Page({
  data: {
    loading: false,
    user: null,
    avatarText: 'U',
  },

  onShow() {
    this.syncTabBar();

    if (!wx.getStorageSync('token')) {
      wx.reLaunch({
        url: '/pages/auth/login',
      });
      return;
    }

    this.loadUser();
  },

  loadUser() {
    this.setData({
      loading: true,
    });

    request('GET', '/auth/me')
      .then((user) => {
        wx.setStorageSync('user', user);
        this.setData({
          user,
          avatarText: getAvatarText(user),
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

  goRatings() {
    wx.navigateTo({
      url: '/pages/mine/ratings',
    });
  },

  goProfile() {
    wx.navigateTo({
      url: '/pages/mine/profile',
    });
  },

  logout() {
    wx.removeStorageSync('token');
    wx.removeStorageSync('user');
    wx.reLaunch({
      url: '/pages/auth/login',
    });
  },

  syncTabBar() {
    if (typeof this.getTabBar !== 'function') {
      return;
    }

    const tabBar = this.getTabBar();

    if (tabBar && typeof tabBar.setSelected === 'function') {
      tabBar.setSelected('/pages/mine/index');
    }
  },
});
