'use strict';

const axios = require('axios');

/**
 * Generic HTTP GET fetcher
 * @param {string} url
 * @param {object} options
 * @returns {Promise<any>}
 */
async function get(url, options = {}) {
  try {
    const response = await axios.get(url, {
      timeout: options.timeout || 15000,
      headers: {
        'User-Agent': 'AIONIX-Backend/1.0',
        ...options.headers,
      },
    });
    return response.data;
  } catch (err) {
    const status  = err.response?.status;
    const message = err.response?.data?.message || err.message;
    throw new Error(status ? `API Error ${status}: ${message}` : `Network Error: ${message}`);
  }
}

/**
 * Generic HTTP POST fetcher
 * @param {string} url
 * @param {object} body
 * @param {object} options
 * @returns {Promise<any>}
 */
async function post(url, body = {}, options = {}) {
  try {
    const response = await axios.post(url, body, {
      timeout: options.timeout || 15000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'AIONIX-Backend/1.0',
        ...options.headers,
      },
    });
    return response.data;
  } catch (err) {
    const status  = err.response?.status;
    const message = err.response?.data?.message || err.message;
    throw new Error(status ? `API Error ${status}: ${message}` : `Network Error: ${message}`);
  }
}

module.exports = { get, post };