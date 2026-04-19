const { request } = require('../../utils/api');

function formatTime(time) {
  if (!time) {
    return '';
  }

  return time.replace('T', ' ').slice(0, 16);
}

Page({
  data: {
    dishId: '',
    loading: false,
    submitting: false,
    dish: null,
    ratings: [],
    ratingValue: 5,
    comment: '',
  },

  onLoad(options) {
    if (!options.dishId) {
      wx.showToast({
        title: '缺少菜品信息',
        icon: 'error',
      });
      return;
    }

    this.setData({
      dishId: options.dishId,
    });

    this.loadDetail();
  },

  loadDetail() {
    const { dishId } = this.data;

    this.setData({
      loading: true,
    });

    Promise.all([
      request('GET', `/dishes/${dishId}`),
      request('GET', '/ratings', {
        dish_id: dishId,
        page: 1,
        size: 10,
      }),
    ])
      .then(([dish, ratingRes]) => {
        const ratings = (ratingRes.items || []).map((item) => ({
          ...item,
          displayTime: formatTime(item.created_at),
        }));

        this.setData({
          dish,
          ratings,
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

  onRateChange(e) {
    this.setData({
      ratingValue: e.detail.value,
    });
  },

  onCommentChange(e) {
    this.setData({
      comment: e.detail.value,
    });
  },

  submitRating() {
    const { dishId, ratingValue, comment, submitting } = this.data;

    if (submitting) {
      return;
    }

    this.setData({
      submitting: true,
    });

    request('POST', '/ratings', {
      dish_id: Number(dishId),
      rating: ratingValue,
      comment: comment.trim() || null,
    })
      .then(() => {
        wx.showToast({
          title: '评价已提交',
          icon: 'success',
        });
        this.setData({
          comment: '',
        });
        this.loadDetail();
      })
      .catch((err) => {
        wx.showToast({
          title: err.message,
          icon: 'error',
        });
      })
      .finally(() => {
        this.setData({
          submitting: false,
        });
      });
  },
});
