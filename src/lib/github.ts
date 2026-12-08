/** Public GitHub profile lookup, used only when the person asks to import. */

export interface GitHubProfile {
  login: string
  name: string | null
  location: string | null
  avatarUrl: string
}

export class GitHubLookupError extends Error {
  constructor(public readonly kind: 'not-found' | 'rate-limited' | 'network') {
    super(kind)
  }
}

const HANDLE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/

export function isValidGitHubHandle(handle: string): boolean {
  return HANDLE.test(handle)
}

export async function fetchGitHubProfile(handle: string): Promise<GitHubProfile> {
  let res: Response
  try {
    res = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
  } catch {
    throw new GitHubLookupError('network')
  }
  if (res.status === 404) throw new GitHubLookupError('not-found')
  if (res.status === 403 || res.status === 429) throw new GitHubLookupError('rate-limited')
  if (!res.ok) throw new GitHubLookupError('network')
  const json = (await res.json()) as {
    login: string
    name: string | null
    location: string | null
    avatar_url: string
  }
  const avatar = new URL(json.avatar_url)
  avatar.searchParams.set('s', '800')
  return { login: json.login, name: json.name, location: json.location, avatarUrl: avatar.toString() }
}
