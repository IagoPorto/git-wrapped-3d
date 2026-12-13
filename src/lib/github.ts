// Types and normalization for the GitHub GraphQL response.
// The query itself lives in YEAR_QUERY so the Worker and scripts share it.

export const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export const YEAR_QUERY = /* GraphQL */ `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      login
      name
      avatarUrl
      createdAt
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        totalRepositoriesWithContributedCommits
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount weekday } }
        }
        commitContributionsByRepository(maxRepositories: 10) {
          repository { nameWithOwner isPrivate stargazerCount primaryLanguage { name color } }
          contributions { totalCount }
        }
      }
    }
  }
`;

interface RawDay { date: string; contributionCount: number; weekday: number }
interface RawRepo {
  repository: {
    nameWithOwner: string;
    isPrivate: boolean;
    stargazerCount: number;
    primaryLanguage: { name: string; color: string | null } | null;
  };
  contributions: { totalCount: number };
}
export interface RawYearResponse {
  data: {
    user: {
      login: string;
      name: string | null;
      avatarUrl: string;
      createdAt: string;
      followers: { totalCount: number };
      contributionsCollection: {
        totalCommitContributions: number;
        totalPullRequestContributions: number;
        totalIssueContributions: number;
        totalPullRequestReviewContributions: number;
        totalRepositoriesWithContributedCommits: number;
        contributionCalendar: { totalContributions: number; weeks: { contributionDays: RawDay[] }[] };
        commitContributionsByRepository: RawRepo[];
      };
    } | null;
  };
}

export interface Day { date: string; count: number; weekday: number; week: number }
export interface Repo { name: string; stars: number; language: string | null; contributions: number }

export interface YearData {
  login: string;
  name: string | null;
  avatarUrl: string;
  year: number;
  /** Year the account was created: the first year worth charting. */
  joinedYear: number;
  followers: number;
  total: number;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  repoCount: number;
  days: Day[];
  repos: Repo[];
}

const safeHttps = (url: string) => (url.startsWith("https://") ? url : "");

export function normalize(raw: RawYearResponse, year: number): YearData | null {
  const u = raw.data.user;
  if (!u) return null;
  const c = u.contributionsCollection;

  const days: Day[] = c.contributionCalendar.weeks.flatMap((w, week) =>
    w.contributionDays
      .filter((d) => d.date.startsWith(String(year)))
      .map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday, week })),
  );

  const repos: Repo[] = c.commitContributionsByRepository
    .filter((r) => !r.repository.isPrivate)
    .map((r) => ({
      name: r.repository.nameWithOwner,
      stars: r.repository.stargazerCount,
      language: r.repository.primaryLanguage?.name ?? null,
      contributions: r.contributions.totalCount,
    }));

  return {
    login: u.login,
    name: u.name?.trim() || null,
    avatarUrl: safeHttps(u.avatarUrl),
    year,
    joinedYear: Number(u.createdAt.slice(0, 4)),
    followers: u.followers.totalCount,
    total: c.contributionCalendar.totalContributions,
    commits: c.totalCommitContributions,
    pullRequests: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    reviews: c.totalPullRequestReviewContributions,
    repoCount: c.totalRepositoriesWithContributedCommits,
    days,
    repos,
  };
}
