<script setup>
import { computed, ref } from 'vue'
const props = defineProps({ wave: Object, indices: Array, mini: Boolean, compact: Boolean, playing: Boolean })
const height = props.mini ? 62 : 112,
  width = props.mini ? 320 : props.compact ? 390 : 820,
  left = props.mini ? 0 : 54,
  span = width - left - 10,
  count = props.mini ? 360 : 1000
const peak = computed(() =>
  Math.max(0.6, ...props.indices.map((i) => Math.max(...props.wave.values[i].slice(0, count).map(Math.abs)))),
)
const scale = computed(() => (props.mini ? 23 / peak.value : 42 / Math.ceil(peak.value)))
const lines = computed(() =>
  props.indices.map((i) => ({
    name: props.wave.leads[i],
    points: props.wave.values[i]
      .slice(0, count)
      .map((v, x) => (left + (span * x) / count).toFixed(2) + ',' + (-v * scale.value).toFixed(2))
      .join(' '),
  })),
)
const cursor = ref()
function inspect(e) {
  if (props.mini) return
  const rect = e.currentTarget.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * width
  const y = ((e.clientY - rect.top) / rect.height) * (height * lines.value.length + 26)
  const index = Math.floor(y / height),
    item = Math.round(((x - left) / span) * count)
  if (index < 0 || index >= lines.value.length || item < 0 || item >= count) {
    cursor.value = null
    return
  }
  cursor.value = {
    x,
    index,
    lead: lines.value[index].name,
    t: (item / 100).toFixed(2),
    v: props.wave.values[props.indices[index]][item],
  }
}
</script>
<template>
  <svg
    :class="['signal', { mini }]"
    :viewBox="[0, 0, width, height * indices.length + (mini ? 0 : 26)].join(' ')"
    role="img"
    aria-label="按时间绘制的心电导联波形"
    @pointermove="inspect"
    @pointerleave="cursor = null"
  >
    <template v-if="!mini">
      <path
        v-for="(_, i) in 51"
        :key="i"
        :d="'M' + (left + (span * i) / 50) + ' 1v' + height * indices.length"
        :stroke="i % 5 ? 'var(--shade)' : 'var(--line)'"
      />
      <text
        v-for="(_, i) in 11"
        :key="'tick' + i"
        :x="left + (i * span) / 10"
        :y="height * indices.length + 17"
        font-size="12"
        text-anchor="middle"
        fill="var(--muted)"
      >
        {{ i }}s
      </text>
    </template>
    <g v-for="(line, i) in lines" :key="line.name" :transform="'translate(0,' + height * (i + 0.5) + ')'">
      <template v-if="!mini">
        <path :d="'M' + left + ' 0h' + span" stroke="var(--line)" />
        <text x="4" y="-13" font-weight="600" fill="currentColor">{{ line.name }}</text>
        <text x="4" y="10" font-size="11" fill="var(--muted)">1 mV</text>
        <path :d="'M38 2h5v-' + scale + 'h-5'" stroke="currentColor" fill="none" />
      </template>
      <polyline
        pathLength="1"
        :points="line.points"
        fill="none"
        stroke="currentColor"
        :stroke-width="compact ? 1.15 : 1.75"
        stroke-linejoin="round"
      />
    </g>
    <g v-if="!cursor && (playing || mini)" class="sweep" :style="{ '--distance': span + 'px' }">
      <path
        :d="'M' + left + ' 0v' + height * indices.length"
        opacity=".68"
        stroke="currentColor"
        stroke-width="2"
      />
      <rect :x="left - 15" width="15" :height="height * indices.length" fill="currentColor" opacity=".08" />
    </g>
    <g v-if="cursor" pointer-events="none">
      <path
        :d="'M' + cursor.x + ' 0v' + height * indices.length"
        stroke="currentColor"
        stroke-dasharray="4 3"
      />
      <circle
        :cx="cursor.x"
        :cy="(cursor.index + 0.5) * height - cursor.v * scale"
        r="4"
        fill="currentColor"
      />
      <g :transform="'translate(' + Math.min(cursor.x + 5, width - 198) + ',' + (cursor.index * height + 3) + ')'">
        <rect width="194" height="28" rx="7" fill="var(--ink)" />
        <text x="10" y="19" font-size="14" fill="var(--paper)">
          {{ cursor.lead }}　{{ cursor.t }} s　{{ cursor.v.toFixed(3) }} mV
        </text>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.signal {
  width: 100%;
  display: block;
  color: var(--primary);
  touch-action: pan-x pan-y pinch-zoom;
  cursor: crosshair;
}
.signal.mini {
  pointer-events: none;
  color: #90f5df;
}
.signal polyline {
  stroke-dasharray: 1;
  animation: reveal 1.2s cubic-bezier(0.2, 0.6, 0.3, 1);
}
.sweep {
  animation: sweep 10s linear infinite;
}
.mini .sweep {
  animation-duration: 3.6s;
}
@keyframes sweep {
  to {
    transform: translateX(var(--distance));
  }
}
@keyframes reveal {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
</style>
