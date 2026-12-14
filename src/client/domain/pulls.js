/** The GitHub pull-request search the review-queue heading links to. */
export function pullsTarget(org) {
  const query = encodeURIComponent(`org:${org} is:pr is:open`);
  return `https://github.com/search?q=${query}&type=pullrequests`;
}
