<script setup lang="ts">
import type { TalkLine } from '~/data/email-demo'

// A recorded SMTP conversation. Lines not said yet keep their place.
defineProps<{ talk: TalkLine[], said: number }>()
</script>

<template>
  <div class="talk">
    <h3>The conversation <span>C your app, S Buggregator</span></h3>
    <ol>
      <li
        v-for="(line, i) in talk"
        :key="i"
        :class="[line.mark && `talk__line--${line.mark}`, { 'talk__line--app': line.from === 'C', 'talk__line--waiting': i >= said }]"
      >
        <i>{{ line.from }}</i><span>{{ line.text }}</span><em v-if="line.took">{{ line.took }}</em>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.talk {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.talk h3 {
  display: flex;
  flex-wrap: wrap;
  gap: 0 10px;
  justify-content: space-between;
  padding: 13px 18px;
  border-bottom: 1px solid theme('colors.code.border');
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.talk h3 span {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 400;
  line-height: 20px;
  color: theme('colors.code.comment');
}

.talk ol {
  min-height: 360px;
  margin: 0;
  padding: 12px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.9;
  list-style: none;
}

.talk li {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  gap: 8px;
  padding: 0 18px;
  color: #aeb6c0;
  overflow-wrap: anywhere;
  transition: opacity 280ms ease-out, transform 280ms ease-out;
}

.talk li i {
  font-style: normal;
  color: theme('colors.code.comment');
}

.talk li em {
  font-style: normal;
}

.talk li.talk__line--app {
  color: theme('colors.code.string');
}

.talk li.talk__line--refused {
  background: rgba(251, 113, 133, 0.16);
  font-weight: 500;
  color: #fecdd3;
}

.talk li.talk__line--refused i {
  color: inherit;
}

.talk li.talk__line--slow {
  background: rgba(251, 191, 36, 0.14);
  color: #fde68a;
}

.talk li.talk__line--waiting {
  visibility: hidden;
  opacity: 0;
  transform: translateY(5px);
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .talk li {
    transition: none;
  }
}

@media (max-width: 767px) {
  .talk ol {
    min-height: 0;
    font-size: 12px;
  }

  .talk li {
    padding: 0 12px;
  }
}
</style>
