const { request } = require('../../utils/api');

function filterStalls(stalls, keyword) {
  const normalized = (keyword || '').trim().toLowerCase();

  if (!normalized) {
    return stalls;
  }

  return stalls.filter((item) => {
    const text = `${item.name || ''} ${item.location || ''} ${item.description || ''}`.toLowerCase();
    return text.indexOf(normalized) > -1;
  });
}

Page({
  data: {
    loading: false,
    loadingMore: false,
    page: 1,
    size: 20,
    hasMore: true,
    searchValue: '',
    stalls: [],
    displayStalls: [],
  },

  onLoad() {
    this.loadStalls(true);
  },

  onShow() {
    this.syncTabBar();
  },

  onPullDownRefresh() {
    this.loadStalls(true).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  onSearchChange(e) {
    const searchValue = e.detail.value;
    const displayStalls = filterStalls(this.data.stalls, searchValue);

    this.setData({
      searchValue,
      displayStalls,
    });
  },

  loadStalls(reset) {
    const { page, size, stalls, loading, loadingMore } = this.data;

    if ((reset && loading) || (!reset && loadingMore)) {
      return Promise.resolve();
    }

    const nextPage = reset ? 1 : page;

    this.setData({
      loading: reset,
      loadingMore: !reset,
    });

    return request('GET', '/stalls', {
      page: nextPage,
      size,
    })
      .then((res) => {
        const mergedList = reset ? res.items : stalls.concat(res.items);

        this.setData({
          stalls: mergedList,
          displayStalls: filterStalls(mergedList, this.data.searchValue),
          page: nextPage + 1,
          hasMore: mergedList.length < res.total,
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
          loadingMore: false,
        });
      });
  },

  loadMore() {
    if (!this.data.hasMore) {
      return;
    }

    this.loadStalls(false);
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset;

    wx.navigateTo({
      url: `/pages/stall/detail?stallId=${id}`,
    });
  },

  syncTabBar() {
    if (typeof this.getTabBar !== 'function') {
      return;
    }

    const tabBar = this.getTabBar();

    if (tabBar && typeof tabBar.setSelected === 'function') {
      tabBar.setSelected('/pages/home/index');
    }
  },
});
