const BASE_URL = 'https://fastapi.ratemyfood.site/api/v1';
const SITE_ORIGIN = BASE_URL.replace(/\/api\/v1\/?$/, '');

function normalizePath(path) {
  if (!path) {
    return '';
  }

  if (/^https?:\/\//.test(path)) {
    return path;
  }

  if (path.indexOf('/api/v1') === 0) {
    return `${SITE_ORIGIN}${path}`;
  }

  return `${BASE_URL}${path.charAt(0) === '/' ? path : `/${path}`}`;
}

function normalizeMediaPath(path) {
  if (typeof path !== 'string' || !path) {
    return path;
  }

  if (/^https?:\/\//.test(path)) {
    return path;
  }

  const normalizedPath = path.charAt(0) === '/' ? path : `/${path}`;

  if (normalizedPath.indexOf('/static/') === 0) {
    return `${SITE_ORIGIN}${normalizedPath}`;
  }

  return path;
}

function normalizeResponseData(data) {
  if (Array.isArray(data)) {
    return data.map((item) => normalizeResponseData(item));
  }

  if (data && typeof data === 'object') {
    const normalized = {};

    Object.keys(data).forEach((key) => {
      normalized[key] = normalizeResponseData(data[key]);
    });

    return normalized;
  }

  return normalizeMediaPath(data);
}

function buildQuery(data) {
  if (!data) {
    return '';
  }

  const segments = [];

  Object.keys(data).forEach((key) => {
    const value = data[key];

    if (value === undefined || value === null || value === '') {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== '') {
          segments.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`);
        }
      });
      return;
    }

    segments.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  });

  return segments.length ? `?${segments.join('&')}` : '';
}

function extractMessage(data, statusCode) {
  if (!data) {
    return statusCode >= 500 ? '服务器开小差了，请稍后重试' : '请求失败，请稍后重试';
  }

  if (typeof data === 'string') {
    return data;
  }

  if (data.message) {
    return data.message;
  }

  if (typeof data.detail === 'string') {
    return data.detail;
  }

  if (Array.isArray(data.detail) && data.detail.length) {
    const firstError = data.detail[0];

    if (firstError.msg) {
      return firstError.msg;
    }
  }

  return statusCode >= 500 ? '服务器开小差了，请稍后重试' : '请求失败，请稍后重试';
}

function handleUnauthorized() {
  wx.removeStorageSync('token');
  wx.removeStorageSync('user');
  wx.reLaunch({
    url: '/pages/auth/login',
  });
}

function request(method, path, data) {
  const requestMethod = (method || 'GET').toUpperCase();
  const token = wx.getStorageSync('token');
  const url = requestMethod === 'GET'
    ? `${normalizePath(path)}${buildQuery(data)}`
    : normalizePath(path);
  const header = {
    'Content-Type': 'application/json',
  };

  if (token) {
    header.Authorization = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method: requestMethod,
      data: requestMethod === 'GET' ? undefined : (data || {}),
      header,
      success(res) {
        const { statusCode, data: responseData } = res;

        if (statusCode >= 200 && statusCode < 300) {
          resolve(normalizeResponseData(responseData));
          return;
        }

        const error = {
          code: statusCode,
          message: extractMessage(responseData, statusCode),
        };

        if (statusCode === 401) {
          handleUnauthorized();
        }

        reject(error);
      },
      fail(error) {
        reject({
          code: -1,
          message: error.errMsg || '网络异常，请检查后重试',
        });
      },
    });
  });
}

module.exports = {
  BASE_URL,
  request,
};
