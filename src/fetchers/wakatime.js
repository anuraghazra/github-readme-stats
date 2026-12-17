// @ts-check

import axios from "axios";
import { REQUEST_TIMEOUT } from "../common/http.js";
import { CustomError, MissingParamError } from "../common/error.js";
import { wakatimeApiDomainAllowlist } from "../common/envs.js";

/**
 * Default WakaTime API domain.
 *
 * @type {string}
 */
const DEFAULT_API_DOMAIN = "wakatime.com";

/**
 * A valid api_domain is a hostname with an optional port only: no scheme,
 * userinfo (`@`), path (`/`), query, or whitespace.
 *
 * @type {RegExp}
 */
const API_DOMAIN_PATTERN = /^[A-Za-z0-9.-]+(:\d{1,5})?$/;

/**
 * Extracts the hostname part (without port) from an allowlist entry.
 *
 * @param {string} entry Allowlist entry, e.g. `wakapi.example.com:8080`.
 * @returns {string} Lowercase hostname part, or empty string if invalid.
 */
const hostnameFromAllowlistEntry = (entry) => {
  if (typeof entry !== "string") {
    return "";
  }
  const hostname = entry.trim().toLowerCase().replace(/\/+$/, "").split(":")[0];
  return hostname || "";
};

/**
 * Checks that a domain is a well-formed hostname with an optional port.
 * Rejects empty labels (`..`, leading/trailing dots) and labels that
 * start or end with a hyphen.
 *
 * @param {string} domain Candidate `hostname[:port]` string.
 * @returns {boolean} Whether the domain is well-formed.
 */
const isValidApiDomain = (domain) => {
  if (!API_DOMAIN_PATTERN.test(domain)) {
    return false;
  }

  const [hostname, port] = domain.split(":");
  if (port !== undefined) {
    const parsedPort = Number(port);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      return false;
    }
  }

  if (hostname.length === 0 || hostname.length > 253) {
    return false;
  }

  return hostname
    .split(".")
    .every(
      (label) =>
        label.length >= 1 &&
        label.length <= 63 &&
        !label.startsWith("-") &&
        !label.endsWith("-"),
    );
};

/**
 * Resolves the API domain to query, enforcing an allowlist.
 *
 * Only `wakatime.com` is allowed by default. Self-hosted instances can
 * allow additional domains via the `WAKATIME_API_DOMAIN_ALLOWLIST`
 * environment variable (see `src/common/envs.js`); matching is done on
 * the hostname part only, ignoring any port.
 *
 * @param {string=} api_domain User-supplied api_domain query parameter.
 * @returns {string} Validated `hostname[:port]` to use in the request URL.
 * @throws {CustomError} If the domain is malformed or not allowlisted.
 */
const resolveApiDomain = (api_domain) => {
  if (!api_domain) {
    return DEFAULT_API_DOMAIN;
  }

  const invalidDomainError = () =>
    new CustomError(
      "The provided api_domain is invalid or not allowed",
      "WAKATIME_INVALID_API_DOMAIN",
    );

  if (typeof api_domain !== "string") {
    throw invalidDomainError();
  }

  // Strip trailing slashes for backwards compatibility
  // (`wakapi.example.com/`), then require `hostname[:port]` only.
  const domain = api_domain.trim().replace(/\/+$/, "").toLowerCase();

  if (!domain || !isValidApiDomain(domain)) {
    throw invalidDomainError();
  }

  const hostname = domain.split(":")[0];
  const allowedHostnames = new Set(
    [DEFAULT_API_DOMAIN, ...wakatimeApiDomainAllowlist]
      .map(hostnameFromAllowlistEntry)
      .filter(Boolean),
  );

  if (!allowedHostnames.has(hostname)) {
    throw invalidDomainError();
  }

  return domain;
};

/**
 * WakaTime data fetcher.
 *
 * @param {{username: string, api_domain: string }} props Fetcher props.
 * @returns {Promise<import("./types").WakaTimeData>} WakaTime data response.
 */
const fetchWakatimeStats = async ({ username, api_domain }) => {
  if (!username) {
    throw new MissingParamError(["username"]);
  }

  const resolvedApiDomain = resolveApiDomain(api_domain);

  try {
    const { data } = await axios.get(
      `https://${resolvedApiDomain}/api/v1/users/${encodeURIComponent(
        username,
      )}/stats?is_including_today=true`,
      { timeout: REQUEST_TIMEOUT, maxRedirects: 0 },
    );

    return data.data;
  } catch (err) {
    const status = err?.response?.status;
    if (typeof status === "number" && (status < 200 || status > 299)) {
      throw new CustomError(
        `Could not resolve to a User with the login of '${username}'`,
        "WAKATIME_USER_NOT_FOUND",
      );
    }
    throw err;
  }
};

export { fetchWakatimeStats, resolveApiDomain };
export default fetchWakatimeStats;
