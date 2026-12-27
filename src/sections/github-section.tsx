import {
  GitHubContent,
  type GitHubRepo,
  type GitHubUser,
} from '@/components/github-content';
import { personalInfo } from '@/data/portfolio';

const owner = personalInfo.social.github.split('/').pop();

async function fetchGitHub<T>(path: string): Promise<T | null> {
  const token = process.env.GITHUB_TOKEN;

  try {
    const res = await fetch(`https://api.github.com/${path}`, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error(`GitHub API returned ${res.status} for ${path}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error(`GitHub API request failed for ${path}:`, err);
    return null;
  }
}

const toPublicUser = ({ public_repos, followers }: GitHubUser): GitHubUser => ({ public_repos, followers });

const toPublicRepo = ({ id, name, description, html_url, language, topics, homepage }: GitHubRepo): GitHubRepo => ({
  id,
  name,
  description,
  html_url,
  language,
  topics,
  homepage,
});

export async function GitHubSection() {
  const [user, ...results] = await Promise.all([
    fetchGitHub<GitHubUser>(`users/${owner}`),
    ...personalInfo.githubRepos.map((name) =>
      fetchGitHub<GitHubRepo>(`repos/${owner}/${name}`),
    ),
  ]);
  const repos = results.filter((repo) => repo !== null).map(toPublicRepo);

  if (repos.length === 0) return null;

  return <GitHubContent repos={repos} user={user && toPublicUser(user)} />;
}
