const { request } = require('../../utils/api');

Page({
  data: {
    email: '',
    password: '',
    loading: false,
  },

  onLoad(options) {
    if (options.email) {
      this.setData({
        email: decodeURIComponent(options.email),
      });
    }
  },

  onShow() {
    const token = wx.getStorageSync('token');

    if (token) {
      wx.switchTab({
        url: '/pages/home/index',
      });
    }
  },

  onEmailChange(e) {
    this.setData({
      email: e.detail.value,
    });
  },

  onPasswordChange(e) {
    this.setData({
      password: e.detail.value,
    });
  },

  handleLogin() {
    const { email, password, loading } = this.data;

    if (loading) {
      return;
    }

    if (!email || !password) {
      wx.showToast({
        title: '请填写邮箱和密码',
        icon: 'error',
      });
      return;
    }

    this.setData({
      loading: true,
    });

    request('POST', '/auth/login', {
      email: email.trim(),
      password,
    })
      .then((res) => {
        wx.setStorageSync('token', res.access_token);
        wx.showToast({
          title: '登录成功',
          icon: 'success',
        });
        wx.switchTab({
          url: '/pages/home/index',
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

  goRegister() {
    wx.navigateTo({
      url: '/pages/auth/register',
    });
  },
});
