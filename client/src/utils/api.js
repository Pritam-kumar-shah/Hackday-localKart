import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const addAddress = (data) => API.put('/auth/address', data);

// Shops
export const getNearbyShops = (lat, lng, radius = 5, category) =>
  API.get(`/shops/nearby?lat=${lat}&lng=${lng}&radius=${radius}${category ? `&category=${category}` : ''}`);
export const getShops = (params) => API.get('/shops', { params });
export const getShop = (id) => API.get(`/shops/${id}`);
export const createShop = (data) => API.post('/shops', data);
export const getMyShop = () => API.get('/shops/my/shop');

// Products
export const getProducts = (params) => API.get('/products', { params });
export const getNearbyProducts = (lat, lng, radius = 5, params = {}) =>
  API.get('/products/nearby', { params: { lat, lng, radius, ...params } });
export const getProduct = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my');
export const getShopOrders = (status) => API.get(`/orders/shop${status ? `?status=${status}` : ''}`);
export const updateOrderStatus = (id, data) => API.put(`/orders/${id}/status`, data);
export const getOrder = (id) => API.get(`/orders/${id}`);
export const simulateTracking = (id) => API.post(`/orders/${id}/simulate`);

// AI
export const smartCart = (data) => API.post('/ai/smart-cart', data);
export const aiChat = (data) => API.post('/ai/chat', data);

export default API;
