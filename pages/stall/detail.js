const { request } = require('../../utils/api');

function getStatusLabel(status) {
  return status === 'active' ? '营业中' : '暂停营业';
}

Page({
  data: {
    stallId: '',
    loading: false,
    stall: null,
    dishes: [],
  },

  onLoad(options) {
    if (!options.stallId) {
      wx.showToast({
        title: '缺少摊位信息',
        icon: 'error',
      });
      return;
    }

    this.setData({
      stallId: options.stallId,
    });

    this.loadDetail();
  },

  loadDetail() {
    const { stallId } = this.data;

    this.setData({
      loading: true,
    });

    Promise.all([
      request('GET', `/stalls/${stallId}`),
      request('GET', '/dishes', {
        stall_id: stallId,
        page: 1,
        size: 20,
      }),
    ])
      .then(([stall, dishRes]) => {
        this.setData({
          stall: {
            ...stall,
            statusText: getStatusLabel(stall.status),
          },
          dishes: dishRes.items || [],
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

  goDishDetail(e) {
    const { id } = e.currentTarget.dataset;

    wx.navigateTo({
      url: `/pages/dish/detail?dishId=${id}`,
    });
  },
});
