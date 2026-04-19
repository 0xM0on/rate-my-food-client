const { request } = require('../../utils/api');

const CATEGORY_OPTIONS = [
  { label: '主食', value: '主食' },
  { label: '配菜', value: '配菜' },
  { label: '汤品', value: '汤品' },
  { label: '饮品', value: '饮品' },
  { label: '小吃', value: '小吃' },
];

function parseMultiText(value) {
  return (value || '')
    .split(/[,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

Page({
  data: {
    loading: false,
    saving: false,
    userId: '',
    email: '',
    nickname: '',
    defaultBudgetLimit: '',
    preferredCategories: [],
    dietaryRequirementsText: '',
    dietaryPreferences: [],
    categoryOptions: CATEGORY_OPTIONS,
  },

  onShow() {
    this.loadProfile();
  },

  loadProfile() {
    this.setData({
      loading: true,
    });

    request('GET', '/auth/me')
      .then((user) => {
        wx.setStorageSync('user', user);
        this.setData({
          userId: user.id,
          email: user.email,
          nickname: user.nickname || '',
          defaultBudgetLimit: user.default_budget_limit || '',
          preferredCategories: user.preferred_categories || [],
          dietaryRequirementsText: (user.dietary_requirements || []).join('，'),
          dietaryPreferences: user.dietary_preferences || [],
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

  onNicknameChange(e) {
    this.setData({
      nickname: e.detail.value,
    });
  },

  onBudgetChange(e) {
    this.setData({
      defaultBudgetLimit: e.detail.value,
    });
  },

  onCategoryChange(e) {
    this.setData({
      preferredCategories: e.detail.value,
    });
  },

  onDietaryChange(e) {
    this.setData({
      dietaryRequirementsText: e.detail.value,
    });
  },

  saveProfile() {
    const {
      userId,
      nickname,
      defaultBudgetLimit,
      preferredCategories,
      dietaryRequirementsText,
      dietaryPreferences,
      saving,
    } = this.data;

    if (saving) {
      return;
    }

    if (!userId) {
      wx.showToast({
        title: '用户信息未加载完成',
        icon: 'error',
      });
      return;
    }

    this.setData({
      saving: true,
    });

    request('PUT', `/users/${userId}`, {
      nickname: nickname.trim() || null,
      default_budget_limit: defaultBudgetLimit.trim() || null,
      preferred_categories: preferredCategories,
      dietary_requirements: parseMultiText(dietaryRequirementsText),
      dietary_preferences: dietaryPreferences,
    })
      .then((user) => {
        wx.setStorageSync('user', user);
        wx.showToast({
          title: '保存成功',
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
          saving: false,
        });
      });
  },
});
