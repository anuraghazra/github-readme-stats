// @ts-check

import axios from "axios";

/**
 * Timeout for outgoing API requests in milliseconds. Kept below the Vercel
 * function maxDuration (10s) so hung requests fail fast instead of being
 * billed for the full duration.
 */
const REQUEST_TIMEOUT = 7000;

/**
 * Send GraphQL request to GitHub API.
 *
 * @param {import('axios').AxiosRequestConfig['data']} data Request data.
 * @param {import('axios').AxiosRequestConfig['headers']} headers Request headers.
 * @returns {Promise<any>} Request response.
 */
const request = (data, headers) => {
  return axios({
    url: "https://api.github.com/graphql",
    method: "post",
    headers,
    data,
    timeout: REQUEST_TIMEOUT,
  });
};

export { request, REQUEST_TIMEOUT };
