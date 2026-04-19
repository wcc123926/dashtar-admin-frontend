import requests from './httpService';
import mockOrders from '../utils/orders';

let ordersData = [...mockOrders];

const OrderServices = {
  getAllOrders(body, headers) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(ordersData);
      }, 300);
    });
  },
  getAvailableOrder(body, headers) {
    return requests.get('/orders/available', body, headers);
  },

  getOrderByUser(id, body) {
    return requests.get(`/orders/user/${id}`, body);
  },

  getOrderById(id, body) {
    return requests.get(`/orders/${id}`, body);
  },

  updateOrder(id, body, headers) {
    console.log('Updating order:', id, body);
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = ordersData.findIndex((order) => order._id === id);
        if (index !== -1) {
          ordersData[index] = {
            ...ordersData[index],
            ...body,
            updatedAt: new Date().toISOString(),
          };
        }
        resolve(ordersData[index]);
      }, 500);
    });
  },

  deleteOrder(id) {
    return requests.delete(`/orders/${id}`);
  },
};

export default OrderServices;
