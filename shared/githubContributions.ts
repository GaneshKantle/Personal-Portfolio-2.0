export type ContributionDay = {
  date: string;
  count: number;
};

export type ContributionsResponse = {
  total: Record<string, number>;
  contributions: ContributionDay[];
};

const GRAPHQL_URL = "https://api.github.com/graphql";

const YEARS_QUERY = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection { contributionYears }
    }
  }
`;

const CALENDAR_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }
`;

async function graphql<T>(
  token: string,
  query: string,
  variables: Record<string, string>,
): Promise<T> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-contributions",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL failed (${res.status})`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length || !json.data) {
    throw new Error(json.errors?.[0]?.message ?? "GitHub GraphQL returned no data");
  }
  return json.data;
}

/** Full contribution history (all years) via GitHub's GraphQL API. */
export async function fetchGithubContributions(
  login: string,
  token: string,
): Promise<ContributionsResponse> {
  const { user } = await graphql<{
    user: { contributionsCollection: { contributionYears: number[] } } | null;
  }>(token, YEARS_QUERY, { login });
  if (!user) throw new Error(`GitHub user "${login}" not found`);

  const years = user.contributionsCollection.contributionYears;

  const calendars = await Promise.all(
    years.map(async (year) => {
      const data = await graphql<{
        user: {
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: number;
              weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
            };
          };
        };
      }>(token, CALENDAR_QUERY, {
        login,
        from: `${year}-01-01T00:00:00Z`,
        to: `${year}-12-31T23:59:59Z`,
      });
      return { year, calendar: data.user.contributionsCollection.contributionCalendar };
    }),
  );

  const total: Record<string, number> = {};
  const contributions: ContributionDay[] = [];
  for (const { year, calendar } of calendars) {
    total[year] = calendar.totalContributions;
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        contributions.push({ date: day.date, count: day.contributionCount });
      }
    }
  }
  contributions.sort((a, b) => a.date.localeCompare(b.date));

  return { total, contributions };
}

function isoDay(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + 1);
  return isoDay(d);
}

/**
 * Public commit calendar from the GitHub REST search API.
 * The contributions HTML page is timing out (504), and this endpoint answers.
 * Counts are public commits, not private activity or issues.
 */
type CommitSearch = {
  total_count?: number;
  items?: { commit?: { committer?: { date?: string }; author?: { date?: string } } }[];
};

const cache = new Map<string, { at: number; data: ContributionsResponse }>();

const GH_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-contributions",
};

async function searchCommits(login: string, page: number): Promise<CommitSearch | null> {
  const url = `https://api.github.com/search/commits?q=${encodeURIComponent(`author:${login}`)}&sort=committer-date&order=desc&per_page=100&page=${page}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: GH_HEADERS });
    if (res.ok) return (await res.json()) as CommitSearch;
    if (res.status !== 403 && res.status !== 429) {
      throw new Error(`GitHub commit search failed (${res.status})`);
    }
    await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
  }
  return null;
}

/** GitHub's graph uses the authored day in the profile timezone, not the push day in UTC. */
function authoredDay(stamp: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(stamp));
}

function tally(counts: Map<string, number>, json: CommitSearch) {
  for (const item of json.items ?? []) {
    const stamp = item.commit?.author?.date ?? item.commit?.committer?.date;
    if (!stamp) continue;
    const date = authoredDay(stamp);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
}

export async function fetchPublicContributions(login: string): Promise<ContributionsResponse> {
  const hit = cache.get(login);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;

  const counts = new Map<string, number>();
  const first = await searchCommits(login, 1);
  if (!first) throw new Error("GitHub commit search is rate limited");
  tally(counts, first);

  const pages = Math.min(10, Math.ceil((first.total_count ?? 0) / 100));
  for (let page = 2; page <= pages; page++) {
    const next = await searchCommits(login, page);
    if (!next) break;
    tally(counts, next);
    if ((next.items?.length ?? 0) < 100) break;
  }

  if (!counts.size) throw new Error("GitHub commit search returned no days");

  const start = [...counts.keys()].sort()[0];
  const today = isoDay(new Date());
  const contributions: ContributionDay[] = [];
  const total: Record<string, number> = {};

  for (let date = start; date <= today; date = addDay(date)) {
    const count = counts.get(date) ?? 0;
    contributions.push({ date, count });
    const year = date.slice(0, 4);
    total[year] = (total[year] ?? 0) + count;
  }

  const data = { total, contributions };
  cache.set(login, { at: Date.now(), data });
  return data;
}

export async function loadContributions(login: string, token?: string) {
  if (token) return fetchGithubContributions(login, token);
  return fetchPublicContributions(login);
}
