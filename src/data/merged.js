// My pull requests that got merged in other people's repos.
// The refresh script and the page both use this, so they can't disagree.
const USER = 'AadiSharma49'
export const MERGED_URL = `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${USER} type:pr is:merged -user:${USER}`)}&per_page=50&sort=updated`

// Newest merge first. An old pull request that was merged today comes out on top.
export const pickMerged = (found) => ({
  count: found.total_count,
  items: found.items
    .filter((i) => i.pull_request?.merged_at)
    .sort((a, b) => b.pull_request.merged_at.localeCompare(a.pull_request.merged_at))
    .slice(0, 6)
    .map((i) => ({
      title: i.title,
      repo: i.repository_url.split('/').slice(-2).join('/'),
      url: i.html_url,
      merged: i.pull_request.merged_at.slice(0, 10),
    })),
})
