// @ts-check

const whitelist = process.env.WHITELIST
  ? process.env.WHITELIST.split(",")
  : undefined;

const gistWhitelist = process.env.GIST_WHITELIST
  ? process.env.GIST_WHITELIST.split(",")
  : undefined;

const excludeRepositories = process.env.EXCLUDE_REPO
  ? process.env.EXCLUDE_REPO.split(",")
  : [];

/**
 * Extra WakaTime API domains (hostnames) allowed via the `api_domain`
 * query parameter, on top of the default `wakatime.com`. Entries are
 * matched against the hostname part only (any port is ignored).
 *
 * @type {string[]}
 */
const wakatimeApiDomainAllowlist = process.env.WAKATIME_API_DOMAIN_ALLOWLIST
  ? process.env.WAKATIME_API_DOMAIN_ALLOWLIST.split(",")
      .map((domain) => domain.trim().toLowerCase())
      .filter(Boolean)
  : [];

export {
  whitelist,
  gistWhitelist,
  excludeRepositories,
  wakatimeApiDomainAllowlist,
};
