// Who may do what on every vexoul.net site: vex-auth keeps it (/v2/permissions), each service reports its admins.
import { siteInfo, type NetworkSite } from '@vex/ui'
import type { Account } from '@vex/ui/account'

export interface Someone {
  id: string
  /** Null when vex-auth has never seen them sign in. */
  login: string | null
  display_name: string | null
}
export interface Person extends Someone {
  permissions: string[]
  comment: boolean
}
export interface Service {
  id: string
  permissions: { id: string; label: string }[]
  /** It has comments, so someone can be kept from commenting. */
  comments: boolean
  admins: Someone[]
  people: Person[]
}
export interface Permissions {
  page_admins: Someone[]
  comment_moderators: Someone[]
  services: Service[]
}
type Held = Pick<Person, 'permissions' | 'comment'>
export interface Change {
  id: number
  at: string
  /** Null for someone without a Twitch id, such as a password login on the bot's site. */
  by: Someone | null
  person: Someone
  service: string
  before: Held
  after: Held
}

/** vex-auth's services by their client id there. One that isn't here shows under its id. */
const SERVICES: Record<string, { title: string; site: NetworkSite; admins: string }> = {
  gallery: { title: 'Cat pictures', site: siteInfo('cats'), admins: 'Owner: everything' },
  dtp: { title: 'DoomTP Bot', site: siteInfo('dtp'), admins: 'Bot owner: everything' },
  'vods-admin': { title: 'VODs', site: siteInfo('vods'), admins: 'Admin: everything' },
  'keeki-admin': { title: 'keeki_dechu VODs', site: siteInfo('keekivods'), admins: 'Admin: everything' },
}
export const serviceTitle = (id: string): string => SERVICES[id]?.title ?? id
export const serviceSite = (id: string): NetworkSite | undefined => SERVICES[id]?.site
export const adminLabel = (id: string): string => SERVICES[id]?.admins ?? 'Admin: everything'

/** What a change did, in words: "+ Add photos, − Moderate comments". */
export function describeChange(change: Pick<Change, 'before' | 'after'>, labels: Map<string, string>): string {
  const { before, after } = change
  const label = (id: string) => labels.get(id) ?? id
  const parts = [
    ...after.permissions.filter((p) => !before.permissions.includes(p)).map((p) => `+ ${label(p)}`),
    ...before.permissions.filter((p) => !after.permissions.includes(p)).map((p) => `− ${label(p)}`),
  ]
  if (before.comment !== after.comment) parts.push(after.comment ? 'can comment again' : 'blocked from commenting')
  return parts.join(', ')
}

const REFUSED: Record<string, string> = {
  signed_out: 'You were signed out. Sign in again.',
  csrf: 'Your sign-in changed. Reload the page and try again.',
  forbidden: 'This page is only for the admins of vexoul.net.',
  origin_not_allowed: 'This only works on vexoul.net itself.',
  is_admin: 'They are an admin there, which is set on the server.',
  unknown_permission: 'That permission is gone. Reload the page.',
  rate_limited: 'Too many changes at once. Wait a minute.',
}

export class RefusedError extends Error {
  constructor(
    readonly code: string,
    status: number,
  ) {
    super(REFUSED[code] ?? `That didn't work (${status}). Try again.`)
  }
}

async function ask(account: Account, path: string, init?: RequestInit): Promise<Response> {
  let res: Response
  try {
    res = await account.request(`/v2/permissions${path}`, init)
  } catch (e) {
    if (init?.signal?.aborted) throw e
    throw new Error("Couldn't reach the sign-in service. Try again.")
  }
  if (!res.ok) throw new RefusedError((await res.json().catch(() => null))?.code ?? '', res.status)
  return res
}

export const loadPermissions = async (account: Account, signal?: AbortSignal): Promise<Permissions> => (await ask(account, '', { signal })).json()

export const loadChanges = async (account: Account, cursor: string | null, signal?: AbortSignal): Promise<{ items: Change[]; next_cursor: string | null }> =>
  (await ask(account, `/log?${new URLSearchParams({ limit: '20', ...(cursor ? { cursor } : {}) })}`, { signal })).json()

export async function savePerson(account: Account, service: string, id: string, person: Held & { login: string }): Promise<void> {
  await ask(account, `/${encodeURIComponent(service)}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(person),
  })
}

/** Someone on Twitch as they are now, through the bot's public lookup: people are kept by id, and a name can change. */
export async function findTwitchUser(key: { id: string } | { login: string }): Promise<{ id: string; login: string } | null> {
  let res: Response
  try {
    res = await fetch(`${siteInfo('dtp').href}/api/v2/twitch/users?${new URLSearchParams(key)}`, { headers: { Accept: 'application/json' } })
  } catch {
    throw new Error("Couldn't look that name up on Twitch. Try again.")
  }
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Couldn't look that name up on Twitch (${res.status}). Try again.`)
  const { id, login } = await res.json()
  return { id: String(id), login }
}
