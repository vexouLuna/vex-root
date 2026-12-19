<script setup lang="ts">
// One service: its admins, who can't be changed here, then everyone else with a permission there.
import { VxButton, VxCallout, VxChip, VxDialog, VxField, VxInput, VxSwitch, VxTable } from '@vex/ui'
import { useAccount } from '@vex/ui/account'
import { computed, ref } from 'vue'
import { adminLabel, findTwitchUser, savePerson, serviceSite, serviceTitle, type Person, type Service, type Someone } from '@/lib/permissions'

const props = defineProps<{ service: Service; nameOf: (who: Someone) => string }>()
const emit = defineEmits<{ saved: [] }>()
const account = useAccount()

type Row = Person | (Someone & { admin: true })
const rows = computed<Row[]>(() => [...props.service.admins.map((a) => ({ ...a, admin: true as const })), ...props.service.people])
const site = computed(() => serviceSite(props.service.id))
const editable = computed(() => props.service.permissions.length > 0 || props.service.comments)
const columns = computed(() => [
  { key: 'who', label: 'Who', nowrap: true },
  { key: 'may', label: 'May', wrap: true },
  ...(editable.value ? [{ key: 'edit', label: '', align: 'right' as const }] : []),
])
const labels = (p: Person) => props.service.permissions.filter(({ id }) => p.permissions.includes(id))

const open = ref(false)
const person = ref<Person | null>(null) // null while adding someone
const login = ref('')
const given = ref<string[]>([])
const comment = ref(true)
const busy = ref(false)
const failed = ref('')
function edit(who: Person | null) {
  person.value = who
  login.value = who ? props.nameOf(who) : ''
  given.value = [...(who?.permissions ?? [])]
  comment.value = who?.comment ?? true
  failed.value = ''
  open.value = true
}
const toggle = (id: string, on: boolean) => (given.value = on ? [...given.value, id] : given.value.filter((p) => p !== id))

async function save() {
  busy.value = true
  failed.value = ''
  try {
    let id = person.value?.id
    let name = login.value
    if (!id) {
      if (!given.value.length && comment.value) throw new Error('Give them something first: anyone can comment.')
      const wanted = name.trim().replace(/^@/, '').toLowerCase()
      const user = await findTwitchUser({ login: wanted })
      if (!user) throw new Error(`There is no Twitch user called ${wanted}.`)
      if (rows.value.some((r) => r.id === user.id)) throw new Error(`${user.login} is on the list already.`)
      ;({ id, login: name } = user)
    }
    await savePerson(account, props.service.id, id, { login: name, permissions: given.value, comment: comment.value })
    open.value = false
    emit('saved')
  } catch (e) {
    failed.value = e instanceof Error ? e.message : String(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="service">
    <div class="head">
      <h2>{{ serviceTitle(service.id) }}</h2>
      <a v-if="site" :href="site.href" class="vx-mono">{{ site.host }}</a>
      <VxButton v-if="editable" size="sm" class="add" :aria-label="`Add someone to ${serviceTitle(service.id)}`" @click="edit(null)">Add someone</VxButton>
    </div>
    <VxTable :columns="columns" :rows="rows" row-key="id" :label="serviceTitle(service.id)">
      <template #cell-who="{ row }">
        <a :href="`https://www.twitch.tv/${nameOf(row)}`" target="_blank" rel="noopener" :title="`Twitch id ${row.id}`">{{ nameOf(row) }}</a>
      </template>
      <template #cell-may="{ row }">
        <span v-if="'admin' in row" class="chips"><VxChip>🔒 {{ adminLabel(service.id) }}</VxChip></span>
        <span v-else class="chips">
          <VxChip v-for="p in labels(row)" :key="p.id" tone="accent">{{ p.label }}</VxChip>
          <VxChip v-if="!row.comment" tone="bad">Can't comment</VxChip>
        </span>
      </template>
      <template #cell-edit="{ row }">
        <VxButton v-if="!('admin' in row)" size="sm" :aria-label="`Edit ${nameOf(row)} on ${serviceTitle(service.id)}`" @click="edit(row)">Edit</VxButton>
      </template>
    </VxTable>
    <p v-if="service.id === 'dtp'" class="vx-muted note">
      Roles in one channel belong to its broadcaster: they are on <a :href="`${site?.href}/manage`">{{ site?.host }}/manage</a>.
    </p>

    <VxDialog v-model:open="open" :title="`${person ? nameOf(person) : 'Add someone'} · ${serviceTitle(service.id)}`" width="440px" :dismissable="!busy">
      <form :id="`form-${service.id}`" class="form" @submit.prevent="save">
        <VxCallout v-if="failed" tone="error">{{ failed }}</VxCallout>
        <VxField v-if="!person" v-slot="{ id: field }" label="Twitch name">
          <VxInput :id="field" v-model="login" required autofocus pattern="\s*@?[A-Za-z0-9_]{1,25}\s*" title="A Twitch name, like vexouluna" autocomplete="off" />
        </VxField>
        <VxSwitch v-for="p in service.permissions" :key="p.id" :model-value="given.includes(p.id)" @update:model-value="toggle(p.id, $event)">{{ p.label }}</VxSwitch>
        <VxSwitch v-if="service.comments" v-model="comment">Comment, as anyone can</VxSwitch>
        <p v-if="person" class="vx-muted note">With nothing given{{ service.comments ? ' and Comment on' : '' }}, they leave this list.</p>
      </form>
      <template #actions="{ close }">
        <VxButton :disabled="busy" @click="close">Cancel</VxButton>
        <VxButton type="submit" :form="`form-${service.id}`" variant="primary" :loading="busy">Save</VxButton>
      </template>
    </VxDialog>
  </section>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin-bottom: 8px; }
.head h2 { margin: 0; font-size: 18px; }
.head a { font-size: 12px; }
.add { margin-left: auto; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.form { display: flex; flex-direction: column; gap: 14px; }
.note { margin: 8px 0 0; font-size: 13px; }
</style>
