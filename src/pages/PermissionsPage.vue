<script setup lang="ts">
// Every permission on every vexoul.net site, for vex-auth's admins (AUTH_ADMIN_IDS).
import { VxAccount, VxButton, VxCallout, VxEmptyState, VxLoadState, VxPageHead, VxSiteShell, VxSpinner, VxTable, timeAgo } from '@vex/ui'
import { useAccount } from '@vex/ui/account'
import { computed, reactive, ref, watch } from 'vue'
import ServicePermissions from '@/components/ServicePermissions.vue'
import {
  describeChange,
  findTwitchUser,
  loadChanges,
  loadPermissions,
  RefusedError,
  serviceTitle,
  type Change,
  type Permissions,
  type Someone,
} from '@/lib/permissions'

const account = useAccount()
const all = ref<Permissions | null>(null)
const changes = ref<Change[]>([])
const cursor = ref<string | null>(null)
const error = ref<Error | null>(null)
const loading = ref(false)
const notAllowed = ref(false)

// Names as they are on Twitch now. Without an answer, the one vex-auth has stays.
const logins = reactive(new Map<string, string>())
const asked = new Set<string>()
const nameOf = (who: Someone) => logins.get(who.id) ?? who.login ?? who.id
function lookUp(people: Someone[]) {
  for (const { id } of people) {
    if (asked.has(id) || !/^\d+$/.test(id)) continue // someone who was forgotten has no Twitch id here
    asked.add(id)
    findTwitchUser({ id }).then((u) => u && logins.set(id, u.login), () => asked.delete(id))
  }
}

async function load() {
  loading.value = true
  error.value = null
  notAllowed.value = false
  const id = account.user.value?.id
  try {
    const [found, log] = await Promise.all([loadPermissions(account), loadChanges(account, null)])
    if (id !== account.user.value?.id) return
    all.value = found
    changes.value = log.items
    cursor.value = log.next_cursor
    lookUp([...found.page_admins, ...found.comment_moderators, ...found.services.flatMap((s) => [...s.admins, ...s.people])])
    lookUp(log.items.flatMap((c) => (c.by ? [c.by, c.person] : [c.person])))
  } catch (e) {
    if (e instanceof RefusedError && e.code === 'forbidden') notAllowed.value = true
    else error.value = e instanceof Error ? e : new Error(String(e))
  } finally {
    loading.value = false
  }
}
async function more() {
  loading.value = true
  try {
    const log = await loadChanges(account, cursor.value)
    changes.value.push(...log.items)
    cursor.value = log.next_cursor
    lookUp(log.items.flatMap((c) => (c.by ? [c.by, c.person] : [c.person])))
  } catch (e) {
    error.value = e instanceof Error ? e : new Error(String(e))
  } finally {
    loading.value = false
  }
}
watch(
  () => account.user.value?.id,
  (id) => {
    all.value = null
    changes.value = []
    if (id) void load()
  },
  { immediate: true },
)

const labels = computed(() => new Map(all.value?.services.flatMap((s) => s.permissions.map((p) => [p.id, p.label] as const))))
const everywhere = computed(() => {
  const rows = new Map<string, Someone & { may: string[] }>()
  const add = (people: Someone[], what: string) => {
    for (const who of people) rows.set(who.id, { ...who, may: [...(rows.get(who.id)?.may ?? []), what] })
  }
  add(all.value?.page_admins ?? [], 'Change permissions on this page')
  add(all.value?.comment_moderators ?? [], 'Delete comments on any site')
  return [...rows.values()]
})
const everywhereColumns = [
  { key: 'who', label: 'Who', nowrap: true },
  { key: 'may', label: 'May', wrap: true },
]
const changeColumns = [
  { key: 'at', label: 'When', nowrap: true, muted: true },
  { key: 'who', label: 'Who', nowrap: true },
  { key: 'service', label: 'Where', nowrap: true },
  { key: 'what', label: 'Change', wrap: true },
  { key: 'by', label: 'By', nowrap: true, muted: true },
]
</script>

<template>
  <VxSiteShell site="root">
    <template #account><VxAccount profile-href="/account" /></template>
    <div class="permissions">
      <VxPageHead title="Permissions" />

      <div v-if="!account.ready.value" class="loading"><VxSpinner /></div>
      <VxEmptyState v-else-if="!account.user.value" title="Signed out" text="Sign in with Twitch to see the permissions.">
        <template #actions>
          <VxButton variant="primary" :disabled="!account.enabled" @click="account.signIn()">Sign in with Twitch</VxButton>
        </template>
      </VxEmptyState>
      <VxEmptyState v-else-if="notAllowed" title="Not for you" text="This page is only for the admins of vexoul.net." />

      <template v-else>
        <p class="vx-muted intro">Who may do what on every site, by Twitch id, so a new name changes nothing. 🔒 is set on the server and can't be changed here.</p>
        <VxLoadState :data="all" :error="error" :stale="!!all" :loading="loading" error-title="Couldn't load the permissions" @retry="load">
          <template #default="{ data }">
            <div class="sections">
              <ServicePermissions v-for="s in data.services" :key="s.id" :service="s" :name-of="nameOf" @saved="load" />
              <VxCallout v-if="!data.services.length">No site has reported its permissions yet.</VxCallout>

              <section>
                <h2>Every site</h2>
                <VxTable :columns="everywhereColumns" :rows="everywhere" row-key="id" label="Every site">
                  <template #cell-who="{ row }">
                    <a :href="`https://www.twitch.tv/${nameOf(row)}`" target="_blank" rel="noopener" :title="`Twitch id ${row.id}`">{{ nameOf(row) }}</a>
                  </template>
                  <template #cell-may="{ row }">🔒 {{ row.may.join(', ') }}</template>
                </VxTable>
              </section>

              <section>
                <h2>Changes</h2>
                <VxTable :columns="changeColumns" :rows="changes" row-key="id" label="Changes" empty="Nothing has been changed yet.">
                  <template #cell-at="{ row }"><time :datetime="row.at" :title="new Date(row.at).toLocaleString()">{{ timeAgo(row.at) }}</time></template>
                  <template #cell-who="{ row }">{{ nameOf(row.person) }}</template>
                  <template #cell-service="{ row }">{{ serviceTitle(row.service) }}</template>
                  <template #cell-what="{ row }">{{ describeChange(row, labels) }}</template>
                  <template #cell-by="{ row }">{{ row.by ? nameOf(row.by) : 'password login' }}</template>
                </VxTable>
                <VxButton v-if="cursor" size="sm" class="more" :loading="loading" @click="more">Older changes</VxButton>
              </section>
            </div>
          </template>
        </VxLoadState>
      </template>
    </div>
  </VxSiteShell>
</template>

<style scoped>
.permissions { max-width: 860px; width: 100%; margin: 0 auto; }
.loading { display: flex; justify-content: center; padding: 40px 0; }
.intro { margin: 0 0 24px; }
.sections { display: flex; flex-direction: column; gap: 36px; }
.sections h2 { margin: 0 0 8px; font-size: 18px; }
/* The names line up from one table to the next. */
.sections :deep(th:first-child) { width: 190px; }
.more { margin-top: 12px; }
</style>
