<script setup lang="ts">
import StencilText from '~/components/brand/StencilText.vue'

// The side of an aeroplane along the bottom of the 404 page: nose with a
// propeller, an open cockpit, the hull, the tail. One unit of the drawing is
// `--u` (brand-404.css), so the nose and the tail keep their shape at any width
// and only the hull between them grows. The slot is what is painted on the hull.
// `.spine`, `.keep-off` and `.perch` tell runaway.js where the beetle may be,
// `.gun` where the shots come from: the pilot.
const ship = ref<HTMLElement | null>(null)

/** A mark was stamped: the machine shakes; at a round number it hops. */
function shake(isRound: boolean) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const y = isRound ? [0, 6, -26, -30, 4, 0] : [0, 4, -2, 1, 0]
  ship.value?.animate(y.map(v => ({ translate: `0 ${v}px`, rotate: isRound && v < -20 ? '-0.5deg' : '0deg' })), { duration: isRound ? 1100 : 320, easing: 'ease-out' })
}
defineExpose({ shake })
</script>

<template>
  <div class="plane">
    <div class="plane__sky" aria-hidden="true">
      <svg v-for="n in 3" :key="n" class="cloud" viewBox="0 0 190 60"><path d="M30 58a24 24 0 0 1-2-48 34 34 0 0 1 62-2 26 26 0 0 1 42 12 19 19 0 0 1 24 38Z" /></svg>
    </div>
    <div ref="ship" class="plane__ship">
      <svg class="plane__tail" viewBox="0 0 330 520" aria-hidden="true">
        <g class="keep-off">
          <path class="p-light" d="M104 124C156 104 178 44 204 14Q214 4 228 4H256Q271 4 274 19L300 168Z" />
          <path class="p-white" d="M250 4H256Q271 4 274 19L300 168L272 158Z" />
        </g>
        <path class="p-hull" d="M0 110H60C130 111 190 126 304 158Q318 163 314 178C276 262 140 356 0 440Z" />
        <path class="p-edge" d="M0 111H60C130 112 190 127 304 159" />
        <path class="p-line" d="M78 111V396" />
        <path class="p-rivet" d="M88 122V390M96 140C160 146 210 158 262 176" />
        <path class="p-wing" d="M164 186Q170 174 190 174H296Q312 174 312 183T296 192H176Q162 192 164 186Z" />
        <StencilText text="404" class="plane__number" x="178" y="84" width="62" height="25" />
      </svg>
      <div class="plane__hull spine" aria-hidden="true" />
      <svg class="plane__nose" viewBox="0 0 620 520" aria-hidden="true">
        <!-- The pilot, behind the edge of the cockpit. -->
        <g class="pilot">
          <g class="scarf"><path d="M404 92C430 80 446 100 470 88S510 74 530 84L526 100C508 92 494 104 472 106S430 100 408 108Z" /></g>
          <path class="p-helmet" d="M352 124C354 100 370 92 386 92S420 100 422 124Z" />
          <circle class="p-helmet" cx="384" cy="68" r="27" />
          <path class="p-face" d="M360 66H378V88Q366 90 362 82Z" />
          <path class="p-strap" d="M360 62H410" />
          <rect class="p-goggles" x="353" y="52" width="26" height="20" rx="9" />
          <path class="p-shine" d="M361 58L366 58" />
        </g>
        <path class="p-hull" d="M84 196C132 146 214 110 322 110H444C456 92 470 86 488 88C530 92 552 110 592 110H620V520H330C186 472 84 356 84 268Z" />
        <path class="p-edge" d="M150 154C196 126 256 111 322 111H444C456 93 470 87 488 89C530 93 552 111 592 111H620" />
        <path class="p-pit" d="M326 110H446C442 124 430 127 414 127H352C336 127 328 122 326 110Z" />
        <path class="p-glass" d="M304 110L336 64Q340 60 344 64L346 110Z" />
        <rect class="keep-off" x="300" y="40" width="190" height="80" fill="none" />
        <!-- The cowling. -->
        <path class="p-light" d="M84 196C100 180 124 164 150 151V390C108 348 84 304 84 268Z" />
        <path class="p-line" d="M150 151V390M318 134V520M490 111V520" />
        <path class="p-rivet" d="M160 156V396M308 134V510M328 146V516M480 122V516M500 122V516" />
        <g class="p-pipes"><rect v-for="n in 5" :key="n" :x="142 + n * 27" y="186" width="20" height="12" rx="6" /></g>
        <ellipse class="p-disc keep-off" cx="76" cy="232" rx="13" ry="186" />
        <g class="blades"><path class="p-blade" d="M76 232C64 170 62 90 70 50Q76 40 82 50C90 90 88 170 76 232C88 294 90 374 82 414Q76 424 70 414C62 374 64 294 76 232Z" /><path class="p-tip" d="M67 74Q68 58 70 50Q76 40 82 50Q84 58 85 74ZM67 390Q68 406 70 414Q76 424 82 414Q84 406 85 390Z" /></g>
        <path class="p-white" d="M92 196C56 198 30 220 26 232C30 244 56 266 92 268Z" />
      </svg>
      <svg class="plane__wing" viewBox="0 0 560 90" aria-hidden="true">
        <path class="p-wing" d="M64 8Q80 0 110 0H470Q492 0 506 12L560 90H0Q28 34 64 8Z" />
        <path class="p-rivet" d="M84 14H480" />
        <StencilText text="NO BUGS" x="110" y="26" width="170" height="28" />
      </svg>
      <StencilText text="BUGGREGATOR" class="plane__name" />
      <slot />
      <div class="plane__glint" aria-hidden="true" />
      <i class="gun" /><i class="perch perch--wing" /><i class="perch perch--spine" />
    </div>
  </div>
</template>
