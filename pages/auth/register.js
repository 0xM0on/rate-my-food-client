const { request } = require('../../utils/api');

Page({
  data: {
    email: '',
    code: '',
    password: '',
    sending: false,
    loading: false,
    codeSent: false,
  },

  onEmailChange(e) {
    this.setData({
      email: e.detail.value,
    });
  },

  onCodeChange(e) {
    this.setData({
      code: e.detail.value,
    });
  },

  onPasswordChange(e) {
    this.setData({
      password: e.detail.value,
    });
  },

  sendCode() {
    const { email, sending } = this.data;

    if (sending) {
      return;
    }

    if (!email) {
      wx.showToast({
        title: '请先输入邮箱',
        icon: 'error',
      });
      return;
    }

    this.setData({
      sending: true,
    });

    request('POST', '/auth/send-code', {
      email: email.trim(),
      purpose: 'register',
    })
      .then(() => {
        this.setData({
          codeSent: true,
        });
        wx.showToast({
          title: '验证码已发送',
          icon: 'success',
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
          sending: false,
        });
      });
  },

  handleRegister() {
    const { email, code, password, loading } = this.data;

    if (loading) {
      return;
    }

    if (!email || !code || !password) {
      wx.showToast({
        title: '请补全注册信息',
        icon: 'error',
      });
      return;
    }

    this.setData({
      loading: true,
    });

    request('POST', '/auth/register', {
      email: email.trim(),
      code: code.trim(),
      password,
    })
      .then(() => {
        wx.showToast({
          title: '注册成功',
          icon: 'success',
        });
        wx.redirectTo({
          url: `/pages/auth/login?email=${encodeURIComponent(email.trim())}`,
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

  goLogin() {
    wx.navigateBack({
      delta: 1,
      fail() {
        wx.redirectTo({
          url: '/pages/auth/login',
        });
      },
    });
  },
});
