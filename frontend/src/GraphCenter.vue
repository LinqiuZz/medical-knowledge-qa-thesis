<script setup>
import { computed, ref } from 'vue'
import { ChevronDown, Check } from '@lucide/vue'
import {
  PopoverRoot,
  PopoverTrigger,
  PopoverPortal,
  PopoverContent,
  ListboxRoot,
  ListboxFilter,
  ListboxContent,
  ListboxVirtualizer,
  ListboxItem,
} from 'reka-ui'
import { catalog, name } from './service.js'
import { filterTerms } from './filter-terms.js'

const props = defineProps({ center: String })
const emit = defineEmits(['select'])
const open = ref(false)
const query = ref('')
const matches = computed(() => filterTerms(catalog.value, query.value).map((term) => term.id))
function select(id) {
  open.value = false
  if (id && id !== props.center) emit('select', id)
}
</script>

<template>
  <label
    >中心术语
    <PopoverRoot v-model:open="open" @update:open="query = ''">
      <PopoverTrigger id="origin" class="workspace-trigger" :data-center="center" :disabled="!catalog.length">
        <span>{{ name(center) }} · {{ center }}</span
        ><ChevronDown :size="16" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="workspace-menu term-picker"
          aria-label="切换中心术语"
          align="start"
          :side-offset="5"
          :collision-padding="12"
        >
          <ListboxRoot :model-value="center" @update:model-value="select">
            <ListboxFilter
              v-model="query"
              auto-focus
              aria-label="查找中心术语"
              placeholder="搜索名称、别名或编号"
            />
            <ListboxContent class="term-results" aria-label="匹配术语">
              <ListboxVirtualizer :options="matches" :estimate-size="44" v-slot="{ option }">
                <ListboxItem :value="option" class="workspace-option">
                  <span :title="name(option)">{{ name(option) }}</span><small>{{ option }}</small>
                  <Check v-if="option === center" :size="16" />
                </ListboxItem>
              </ListboxVirtualizer>
            </ListboxContent>
            <p v-if="!matches.length" class="muted" role="status">暂无匹配术语</p>
          </ListboxRoot>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </label>
</template>

<style>
.workspace-menu.term-picker {
  width: min(360px, 92vw);
  max-height: var(--reka-popover-content-available-height);
  overflow: auto;
}
.term-picker input {
  width: 100%;
}
.term-results .workspace-option {
  width: 100%;
  height: 44px;
}
.term-results .workspace-option span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.term-results .workspace-option small {
  color: var(--muted);
}
.term-results {
  max-height: 308px;
  overflow-y: auto;
  margin-top: 6px;
}
</style>
