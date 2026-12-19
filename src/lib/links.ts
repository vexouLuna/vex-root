import { siteInfo, type AccentSiteId } from '@vex/ui'
import { TWITCH_CHANNEL, TWITCH_URL } from './config'

export interface SiteLink {
  name: string
  handle: string
  href: string
  /** An entry in the site list with an accent (the shop included): its handle takes that accent. */
  site?: AccentSiteId
  /** Its icon in public/links/, without the .svg; a placeholder without one. */
  icon?: string
}

export interface LinkGroup {
  title: string
  links: SiteLink[]
}

const vods = siteInfo('vods')
const shop = siteInfo('shop')
const status = siteInfo('status')
const dtp = siteInfo('dtp')
const keekivods = siteInfo('keekivods')
const cats = siteInfo('cats')

export const TWITCH_LINK: SiteLink = { name: 'Twitch', icon: 'twitch', handle: `ttv/${TWITCH_CHANNEL}`, href: TWITCH_URL }
export const VODS_LINK: SiteLink = { name: 'VODs', icon: 'vexoul-vods', handle: vods.host, href: vods.href, site: 'vods' }
export const STATUS_LINK: SiteLink = { name: 'Status', icon: 'vexoul-status', handle: status.host, href: status.href, site: 'status' }
export const DTP_LINK: SiteLink = { name: 'DoomTP Bot', icon: 'vexoul-dtp', handle: dtp.host, href: dtp.href, site: 'dtp' }
export const CATS_LINK: SiteLink = { name: 'Cat pictures', icon: 'vexoul-felons', handle: cats.host, href: cats.href, site: 'cats' }
/** Friends' sites on vexoul.net. */
export const KEEKIVODS_LINK: SiteLink = { name: 'keeki_dechu VODs', handle: keekivods.host, href: keekivods.href, site: 'keekivods' }
export const SHOP_LINK: SiteLink = { name: 'Shop', icon: 'vexoul-shop', handle: shop.host, href: shop.href, site: 'shop' }

export const LINK_GROUPS: LinkGroup[] = [
  {
    title: 'Stream',
    links: [
      TWITCH_LINK,
      VODS_LINK,
      { name: 'TikTok', icon: 'tiktok', handle: 'tiktok/@vexouluna', href: 'https://tiktok.com/@vexouluna' },
      { name: 'YouTube', icon: 'youtube', handle: 'yt/@vexouluna', href: 'https://youtube.com/@vexouluna' },
    ],
  },
  {
    title: 'Community',
    links: [
      { name: 'Discord Server', icon: 'discord', handle: 'vexoulCord', href: 'https://discord.vexoul.net' },
      {
        name: 'Offline Chat', icon: 'offline-chat',
        handle: `ttv/${TWITCH_CHANNEL}`,
        href: `https://www.twitch.tv/popout/${TWITCH_CHANNEL}/chat?popout=`,
      },
    ],
  },
  {
    title: 'Dev',
    links: [
      { name: 'GitHub', icon: 'github', handle: 'github/vexouluna', href: 'https://github.com/vexouLuna' },
      STATUS_LINK,
      DTP_LINK,
      { name: 'Overlays', handle: 'vexoul.net/obs_sources', href: 'https://vexoul.net/obs_sources' },
    ],
  },
  {
    title: 'Socials',
    links: [
      { name: 'Bluesky', icon: 'bluesky', handle: '@luna.vexoul.net', href: 'https://bsky.app/profile/luna.vexoul.net' },
      { name: 'Twitter', icon: 'twitter', handle: '@vexouluna', href: 'https://x.com/vexouluna' },
      { name: 'VGen', handle: 'vgen/vexouluna', href: 'https://vgen.co/vexouluna' },
      { name: 'Steam', icon: 'steam', handle: 'steam/vexouluna', href: 'https://steamcommunity.com/id/vexouluna/' },
    ],
  },
  {
    title: 'Money',
    links: [
      SHOP_LINK,
      { name: 'Throne', icon: 'throne', handle: 'throne/vexouluna', href: 'https://throne.com/vexouluna' },
    ],
  },
  {
    title: 'Personal',
    links: [CATS_LINK],
  },
  {
    title: 'Friends',
    links: [KEEKIVODS_LINK],
  },
]
