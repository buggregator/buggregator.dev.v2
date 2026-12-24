<script setup lang="ts">
// Who made Buggregator, under the logo: his photo stands in braces, as the
// beetle does in the logo above.
const { t } = useI18n()
</script>

<template>
  <a href="https://linkedin.com/in/butschster" target="_blank" rel="noopener" class="ft-author">
    <span class="ft-author__photo">
      <img src="https://avatars.githubusercontent.com/u/773481?v=4" alt="" width="44" height="44" loading="lazy">
    </span>
    <span>
      <span class="ft-author__name">
        Pavel Buchnev
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </span>
      <span class="ft-author__role">{{ t('footer.creator') }}</span>
    </span>
    <span class="sr-only">(LinkedIn, {{ t('footer.newTab') }})</span>
  </a>
</template>

<style scoped>
.ft-author {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  border-radius: 8px;
  font-family: "DM Sans", sans-serif;
  color: var(--text);
  text-decoration: none;
}

.ft-author:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 4px;
}

.ft-author__photo {
  --brace: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-126 -214 140 428'%3E%3Cpath d='M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200' fill='none' stroke='%23000' stroke-width='30' stroke-linecap='round'/%3E%3C/svg%3E");
  position: relative;
  flex: none;
  padding: 4px 20px;
}

.ft-author__photo img {
  display: block;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--surface-2);
  object-fit: cover;
}

.ft-author__photo::before,
.ft-author__photo::after {
  content: "";
  position: absolute;
  top: 0;
  width: 17px;
  height: 52px;
  background: var(--blue-400);
  -webkit-mask: var(--brace) center / contain no-repeat;
  mask: var(--brace) center / contain no-repeat;
  transition: transform 180ms ease;
}

.ft-author__photo::before { left: 0; transform: scaleX(-1); }
.ft-author__photo::after { right: 0; }
.ft-author:hover .ft-author__photo::before { transform: translateX(-3px) scaleX(-1); }
.ft-author:hover .ft-author__photo::after { transform: translateX(3px); }

.ft-author__name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  white-space: nowrap;
}

.ft-author:hover .ft-author__name {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.ft-author__name svg {
  width: 15px;
  height: 15px;
  color: var(--link);
}

.ft-author__role {
  display: block;
  font-size: 14px;
  line-height: 20px;
  color: var(--text-2);
}

@media (prefers-reduced-motion: reduce) {
  .ft-author__photo::before,
  .ft-author__photo::after {
    transition: none;
  }
}
</style>
