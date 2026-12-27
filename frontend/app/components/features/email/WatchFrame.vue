<script setup lang="ts">
// The body of a drawn watch, 45 mm: the drawing of the app (frontend,
// watch-frame.vue). Laid out in the points of its screen and scaled as a
// whole by `--watch-scale`, so the text breaks the same at any width.
</script>

<template>
  <div class="watch">
    <div class="watch__in">
      <i class="watch__strap watch__strap--top" />
      <i class="watch__strap watch__strap--bottom" />
      <div class="watch__case">
        <i class="watch__crown" />
        <i class="watch__button" />
        <div class="watch__screen">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.watch {
  /* Points of the screen: Apple Tech Talk 10884. */
  --screen-width: 198px;
  --screen-height: 242px;

  position: relative;
  flex: none;
  width: calc((var(--screen-width) + 34px) * var(--watch-scale, 1));
  height: calc((var(--screen-height) + 114px) * var(--watch-scale, 1));
}

.watch__in {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--screen-width) + 28px);
  height: calc(var(--screen-height) + 114px);
  transform: scale(var(--watch-scale, 1));
  transform-origin: 0 0;
}

.watch__strap {
  position: absolute;
  left: 50%;
  width: calc(var(--screen-width) * 0.72);
  height: 62px;
  background: linear-gradient(90deg, #20242c, #3a404b 16%, #434a56 50%, #363c47 84%, #1d2128);
  transform: translateX(-50%);
}

.watch__strap--top {
  top: 0;
  clip-path: polygon(7% 0, 93% 0, 100% 100%, 0 100%);
  mask: linear-gradient(transparent, #000 34px);
}

.watch__strap--bottom {
  bottom: 0;
  clip-path: polygon(0 0, 100% 0, 93% 100%, 7% 100%);
  mask: linear-gradient(#000 calc(100% - 34px), transparent);
}

.watch__case {
  position: absolute;
  top: 43px;
  left: 0;
  width: calc(var(--screen-width) + 28px);
  height: calc(var(--screen-height) + 28px);
  border-radius: 58px;
  background: linear-gradient(125deg, #8b919d, #4a505b 22%, #2e333c 50%, #525965 80%, #7d8490);
  box-shadow: 0 18px 30px -12px rgb(0 0 0 / 55%);
}

.watch__case::before {
  position: absolute;
  inset: 3px;
  border-radius: 55px;
  background: #07080a;
  box-shadow:
    inset 0 0 0 1px #000,
    inset 0 0 7px 1px rgb(255 255 255 / 14%);
  content: "";
}

.watch__crown {
  position: absolute;
  top: 92px;
  right: -7px;
  width: 9px;
  height: 42px;
  border-radius: 2px 5px 5px 2px;
  background: repeating-linear-gradient(#949ba8 0 1.5px, #4b515c 1.5px 3px);
  box-shadow: inset -2px 0 2px rgb(0 0 0 / 35%);
}

.watch__button {
  position: absolute;
  top: 158px;
  right: -3px;
  width: 4px;
  height: 52px;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(90deg, #3b414b, #6b727e);
}

.watch__screen {
  position: absolute;
  top: 14px;
  left: 14px;
  width: var(--screen-width);
  height: var(--screen-height);
  overflow: hidden;
  border-radius: 43px;
  background: #000;
  font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
  font-size: 15px;
  line-height: 1.27;
  color: #fff;
}
</style>
