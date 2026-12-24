<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import McpSwitch from '~/components/features/mcp/McpSwitch.vue'
import { MCP_TOOL_AREAS } from '~/data/mcp-tools'
import { countFound, countTools, shownAreas } from '~/shared/lib/mcp/tools'

// Every tool of the server by area. The two settings show what an assistant
// may still do; the search marks the tools with the visitor's words.
const isReadOnly = ref(false)
const hasXdebugProxy = ref(false)
const search = ref('')
const searchId = useId()

const areas = computed(() => shownAreas(MCP_TOOL_AREAS, { isReadOnly: isReadOnly.value, hasXdebugProxy: hasXdebugProxy.value }, search.value))
const summary = computed(() => {
  if (search.value.trim()) {
    const found = countFound(areas.value)
    return found ? `tools, ${found} found` : 'tools, none with this word'
  }
  return isReadOnly.value ? 'tools, none can change anything' : 'tools'
})
</script>

<template>
  <div class="tools">
    <div class="tools__bar">
      <p class="tools__count" aria-live="polite" aria-atomic="true">{{ countTools(areas) }} <small>{{ summary }}</small></p>
      <div class="tools__switches">
        <McpSwitch v-model="isReadOnly" label="Read-only" setting="read_only: true" />
        <McpSwitch v-model="hasXdebugProxy" label="Xdebug proxy" setting="xdebug.enabled: true" />
      </div>
      <label class="tools__search" :for="searchId">
        <FeatureIcon name="search" /><span class="sr-only">Find a tool</span>
        <input :id="searchId" v-model="search" type="text" autocomplete="off" spellcheck="false" placeholder="Find a tool, e.g. mail">
      </label>
    </div>

    <div class="tools__areas">
      <section v-for="area in areas" :key="area.title" class="tools__area">
        <h3><FeatureIcon :name="area.icon" />{{ area.title }}<small>{{ area.count }}<span class="sr-only"> tools</span></small></h3>
        <ul>
          <li
            v-for="tool in area.tools"
            :key="tool.name"
            class="tool"
            :class="{ 'tool--removed': tool.isRemoved, 'tool--found': tool.isFound, 'tool--added': tool.needsXdebugProxy && !tool.isRemoved }"
          >
            <template v-if="tool.changes"><FeatureIcon name="edit" /><span class="sr-only">{{ tool.isRemoved ? 'taken away: ' : 'changes something: ' }}</span></template>{{ tool.name }}
          </li>
        </ul>
      </section>
    </div>
    <p class="tools__legend" aria-hidden="true"><span class="tool"><FeatureIcon name="edit" />changes something</span></p>
  </div>
</template>

<style scoped>
.tools {
  padding: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.tools__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.tools__count {
  font-size: 30px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.tools__count small {
  font-size: 15px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.tools__switches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tools__search {
  --icon-size: 17px;

  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  color: theme('colors.on-dark.secondary');
}

.tools__search:focus-within {
  outline: 2px solid theme('colors.accent.DEFAULT');
}

.tools__search input {
  width: 190px;
  height: 42px;
  background: none;
  font-size: 15px;
  color: #fff;
  outline: 0;
}

.tools__search input::placeholder {
  color: theme('colors.on-dark.secondary');
  opacity: 1;
}

.tools__areas {
  columns: 3;
  column-gap: 28px;
}

.tools__area {
  break-inside: avoid;
  padding: 14px 0 10px;
  border-top: 1px solid theme('colors.landing-border');
}

.tools__area h3 {
  --icon-size: 18px;

  display: flex;
  gap: 9px;
  align-items: center;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.tools__area h3 :deep(.feature-icon) {
  color: theme('colors.accent.DEFAULT');
}

.tools__area h3 small {
  margin-left: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.tools__area ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tool {
  --icon-size: 13px;

  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin: 0 6px 6px 0;
  padding: 3px 8px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 5px;
  background: theme('colors.landing-base');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.45;
  vertical-align: top;
  color: theme('colors.code.text');
}

.tool :deep(.feature-icon) {
  color: theme('colors.warn.DEFAULT');
}

.tool--added {
  border-color: theme('colors.accent.DEFAULT');
}

.tool--removed {
  border-style: dashed;
  background: none;
  text-decoration: line-through;
  color: theme('colors.on-dark.secondary');
}

.tool--found {
  border-color: theme('colors.warn.DEFAULT');
  background: theme('colors.warn.DEFAULT');
  font-weight: 500;
  color: #1a1300;
}

.tool--found :deep(.feature-icon) {
  color: #1a1300;
}

.tools__legend {
  margin-top: 14px;
}

@media (max-width: 1199px) {
  .tools__areas {
    columns: 2;
  }
}

@media (max-width: 599px) {
  .tools {
    padding: 14px;
  }

  .tools__areas {
    columns: 1;
  }

  .tools__switches,
  .tools__search {
    width: 100%;
  }

  /* 16 px: iOS does not zoom into the field. */
  .tools__search input {
    flex: 1;
    min-width: 0;
    font-size: 16px;
  }
}
</style>
