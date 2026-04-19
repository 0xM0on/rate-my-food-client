const { request } = require('../../utils/api');

function formatTime(time) {
  if (!time) {
    return '';
  }

  return time.replace('T', ' ').slice(0, 16);
}

Page({
  data: {
    loading: false,
    ratings: [],
  },

  onShow() {
    this.loadRatings();
  },

  loadRatings() {
    this.setData({
      loading: true,
    });

    request('GET', '/auth/me')
      .then((user) => {
        return request('GET', '/ratings', {
          user_id: user.id,
          page: 1,
          size: 20,
        });
      })
      .then((res) => {
        const ratingList = res.items || [];
        const dishIds = [];

        ratingList.forEach((item) => {
          if (dishIds.indexOf(item.dish_id) === -1) {
            dishIds.push(item.dish_id);
          }
        });

        return Promise.all(dishIds.map((id) => request('GET', `/dishes/${id}`)))
          .then((dishList) => {
            const dishMap = {};

            dishList.forEach((dish) => {
              dishMap[dish.id] = dish.name;
            });

            return ratingList.map((item) => ({
              ...item,
              dishName: dishMap[item.dish_id] || `菜品 #${item.dish_id}`,
              displayTime: formatTime(item.created_at),
            }));
          });
      })
      .then((ratings) => {
        this.setData({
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
});
