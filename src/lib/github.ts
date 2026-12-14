// Types and normalization for the GitHub GraphQL response.
// The query itself lives in YEAR_QUERY so the Worker and scripts share it.

export const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export const YEAR_QUERY = /* GraphQL */ `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      id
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
          repository { id nameWithOwner isPrivate stargazerCount primaryLanguage { name color } }
          contributions { totalCount }
        }
      }
    }
  }
`;

// Second query: the user's own commit messages on the default branch of their top public repos,
// used to find co-authors (see companions.ts). IDs come from YEAR_QUERY; nothing is concatenated.
export const COMMITS_QUERY = /* GraphQL */ `
  query ($ids: [ID!]!, $author: ID!, $since: GitTimestamp!, $until: GitTimestamp!) {
    nodes(ids: $ids) {
      ... on Repository {
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100, author: { id: $author }, since: $since, until: $until) {
                nodes { message }
              }
            }
          }
        }
      }
    }
  }
`;

export interface RawCommitsResponse {
  data?: {
    nodes: ({
      defaultBranchRef: { target: { history?: { nodes: { message: string }[] } } | null } | null;
    } | null)[];
  };
  errors?: { type?: string }[];
}

interface RawDay { date: string; contributionCount: number; weekday: number }
interface RawRepo {
  repository: {
    id?: string;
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
      id?: string;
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

import type { CompanionStats } from "./companions";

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
  /** Who co-wrote the user's commits. null when it couldn't be checked. */
  companions: CompanionStats | null;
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
    companions: null,
  };
}
