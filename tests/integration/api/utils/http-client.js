/**
 * Reusable HTTP Client for API Testing
 * Extracted common HTTP request functionality from existing tests
 */

import http from 'http';
import https from 'https';

/**
 * Make HTTP request with timeout and error handling
 * @param {string} url - Full URL to request
 * @param {object} options - Request options
 * @param {number} options.timeout - Request timeout in ms (default: 10000)
 * @param {object} options.headers - Additional headers
 * @param {string} options.method - HTTP method (default: 'GET')
 * @returns {Promise<object>} Response with statusCode, duration, data, success
 */
export async function makeRequest(url, options = {}) {
  const {
    timeout = 10000,
    headers = {},
    method = 'GET',
  } = options;

  const PROTOCOL = url.startsWith('https') ? https : http;

  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method,
      headers,
    };

    const req = PROTOCOL.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const end = process.hrtime.bigint();
        const duration = Number(end - start) / 1_000_000; // Convert to milliseconds

        try {
          const json = data ? JSON.parse(data) : {};
          resolve({
            statusCode: res.statusCode,
            duration,
            data: json,
            success: res.statusCode >= 200 && res.statusCode < 300,
            headers: res.headers,
            size: data.length,
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            duration,
            data: data.substring(0, 200),
            success: false,
            error: 'Not JSON',
            headers: res.headers,
            size: data.length,
          });
        }
      });
    });

    req.on('error', (error) => {
      const end = process.hrtime.bigint();
      const duration = Number(end - start) / 1_000_000;
      reject({
        error: error.message,
        duration,
        code: error.code,
      });
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      const end = process.hrtime.bigint();
      const duration = Number(end - start) / 1_000_000;
      reject({
        error: 'Request timeout',
        duration: timeout,
        timeout: true,
      });
    });

    req.end();
  });
}

/**
 * Check if a service is running by making a health check request
 * @param {string} baseUrl - Base URL of the service
 * @param {string} healthEndpoint - Health check endpoint (default: '/')
 * @param {number} timeout - Timeout in ms (default: 2000)
 * @returns {Promise<boolean>} True if service is running
 */
export async function checkServiceHealth(baseUrl, healthEndpoint = '/', timeout = 2000) {
  try {
    const url = `${baseUrl}${healthEndpoint}`;
    const result = await makeRequest(url, { timeout });
    return result.success;
  } catch {
    return false;
  }
}



