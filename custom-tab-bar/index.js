Component({
  data: {
    value: '/pages/home/index',
    list: [
      {
        value: '/pages/home/index',
        pagePath: '/pages/home/index',
        label: '首页',
        icon: 'home',
      },
      {
        value: '/pages/recommend/index',
        pagePath: '/pages/recommend/index',
        label: '推荐',
        icon: 'filter-3',
      },
      {
        value: '/pages/mine/index',
        pagePath: '/pages/mine/index',
        label: '我的',
        icon: 'user',
      },
    ],
  },

  lifetimes: {
    attached() {
      this.updateSelected();
    },
  },

  methods: {
    setSelected(value) {
      if (value && value !== this.data.value) {
        this.setData({
          value,
        });
      }
    },

    updateSelected() {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];

      if (!currentPage || !currentPage.route) {
        return;
      }

      const currentRoute = `/${currentPage.route}`;
      const matched = this.data.list.find((item) => item.pagePath === currentRoute);

      if (matched && matched.value !== this.data.value) {
        this.setSelected(matched.value);
      }
    },

    onChange(e) {
      const nextValue = e.detail.value;
      const nextTab = this.data.list.find((item) => item.value === nextValue);

      if (!nextTab) {
        return;
      }

      this.setData({
        value: nextValue,
      });

      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const currentRoute = currentPage && currentPage.route ? `/${currentPage.route}` : '';

      if (currentRoute === nextTab.pagePath) {
        return;
      }

      wx.switchTab({
        url: nextTab.pagePath,
      });
    },
  },
});
