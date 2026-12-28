<script setup>
// Original vector artwork for the workspace. The live sample is drawn separately.
const veins = [
  'M167 125Q144 144 140 164Q139 180 156 204Q168 222 170 248T188 293',
  'M143 153Q161 169 188 172T229 167',
  'M146 184Q172 194 196 187Q225 186 241 203',
  'M154 201Q186 206 199 230T233 252',
  'M164 221Q181 224 190 247T212 275',
  'M171 246Q173 269 192 277',
  'M139 164Q102 164 74 196',
  'M140 172Q122 186 119 207Q116 218 95 229',
  'M147 194Q133 205 134 231Q133 247 121 254',
  'M157 209Q145 221 152 243T147 275',
  'M113 171Q90 171 77 184',
  'M199 229Q211 236 232 232',
  'M183 192Q197 193 206 208',
  'M120 197Q113 203 88 206',
  'M135 220Q123 231 104 233',
  'M165 241Q158 258 165 274',
]
</script>
<template>
  <div class="art" aria-hidden="true">
    <svg viewBox="0 0 420 340" role="presentation">
      <defs>
        <linearGradient id="muscle" x2=".85" y2=".8">
          <stop stop-color="#f3f7ff" />
          <stop offset=".28" stop-color="#a6b9ff" />
          <stop offset=".55" stop-color="#8481f5" />
          <stop offset=".84" stop-color="#5249d6" />
          <stop offset="1" stop-color="#9297fd" />
        </linearGradient>
        <linearGradient id="aorta" x1=".1" x2="1" y1=".3" y2=".6">
          <stop stop-color="#514bcc" />
          <stop offset=".25" stop-color="#acb6ff" />
          <stop offset=".44" stop-color="#e0edff" />
          <stop offset=".75" stop-color="#9b93ff" />
          <stop offset="1" stop-color="#655edc" />
        </linearGradient>
        <linearGradient id="tube" x1=".5" x2=".67" y1="0" y2="1">
          <stop stop-color="#f7fcff" />
          <stop offset=".33" stop-color="#b3c9ff" />
          <stop offset=".68" stop-color="#7675ef" />
          <stop offset="1" stop-color="#4449c8" />
        </linearGradient>
        <radialGradient id="atrium" cx=".35" cy=".25" r=".8">
          <stop stop-color="#e5faff" />
          <stop offset=".5" stop-color="#9cabff" />
          <stop offset="1" stop-color="#5451d8" />
        </radialGradient>
        <linearGradient id="signal">
          <stop stop-color="#b2b8f9" stop-opacity="0" />
          <stop offset=".3" stop-color="#9795fa" />
          <stop offset="1" stop-color="#7976ec" />
        </linearGradient>
        <path
          id="ecgpath"
          d="M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463"
        />
        <clipPath id="vent">
          <path
            d="M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z"
          />
        </clipPath>
      </defs>
      <g fill="none" stroke="#fff" opacity=".67">
        <circle cx="215" cy="172" r="140" />
        <circle cx="215" cy="172" r="153" stroke-dasharray="2 6" />
        <ellipse cx="215" cy="172" rx="184" ry="103" transform="rotate(-28 215 172)" />
      </g>
      <g class="orbit" fill="#fff" stroke="#b8b8fa" stroke-width="2">
        <circle cx="103" cy="87" r="5" />
        <circle cx="346" cy="123" r="6" />
        <circle cx="306" cy="279" r="4" />
      </g>
      <g fill="none" stroke-width="2.2" stroke-linejoin="round">
        <use href="#ecgpath" stroke="url(#signal)" />
        <use href="#ecgpath" stroke="white" stroke-dasharray="70 690" class="electron" />
      </g>
      <g transform="translate(43 0)">
        <g class="heart">
          <path d="M103 145L87 62L116 56L132 146Z" fill="url(#aorta)" />
          <path
            d="M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166"
            fill="url(#tube)"
          />
          <path
            d="M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z"
            fill="url(#aorta)"
            stroke="#d5dfff"
            stroke-width="1.4"
          />
          <path d="M206 124Q232 117 242 145L230 172L179 161Z" fill="url(#muscle)" />
          <path d="M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z" fill="url(#atrium)" />
          <path
            d="M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z"
            fill="url(#tube)"
            stroke="#cad8ff"
          />
          <ellipse cx="251" cy="88" rx="5" ry="10.8" fill="#6c6cd8" stroke="#dee7ff" />
          <ellipse
            cx="101"
            cy="59"
            rx="15"
            ry="4"
            transform="rotate(-10 101 59)"
            fill="#767ae0"
            stroke="#e5eaff"
          />
          <path d="M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z" fill="url(#atrium)" />
          <g clip-path="url(#vent)">
            <rect x="52" y="117" width="210" height="196" fill="url(#muscle)" />
            <path d="M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z" fill="url(#atrium)" />
            <path
              d="M146 159C184 170 225 151 241 180"
              stroke="#5757cc"
              stroke-width="8"
              opacity=".28"
              fill="none"
            />
            <path
              v-for="i in 30"
              :key="i"
              :d="
                'M64 ' +
                (144 + i * 3.4) +
                ' Q124 ' +
                (90 + i * 7) +
                ' 175 ' +
                (157 + i * 5) +
                ' T254 ' +
                (153 + i * 4.5)
              "
              stroke="#faf9ff"
              stroke-width=".7"
              opacity=".27"
              fill="none"
            />
          </g>
          <g fill="none" stroke-linecap="round">
            <path
              v-for="(d, i) in veins"
              :key="'s' + i"
              :d="d"
              transform="translate(1 2)"
              stroke="#393499"
              opacity=".4"
              :stroke-width="i === 0 ? 6 : i < 10 ? 3.7 : 1.8"
            />
            <path
              v-for="(d, i) in veins"
              :key="i"
              :d="d"
              stroke="#e3efff"
              :stroke-width="i === 0 ? 4 : i < 10 ? 2.5 : 1.1"
            />
            <path
              d="M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65"
              stroke="white"
              stroke-width="3"
              opacity=".6"
            />
          </g>
        </g>
      </g>
    </svg>
  </div>
</template>
<style scoped>
.art {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 36%;
  display: grid;
  place-items: center;
  pointer-events: none;
  z-index: 1;
}
.art svg {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.heart {
  transform-origin: 161px 185px;
  animation: beat 3.2s infinite;
  filter: drop-shadow(0 12px 13px #4241c838);
}
.orbit {
  animation: orbit 42s linear infinite;
  transform-origin: 215px 172px;
}
.electron {
  animation: travel 4s linear infinite;
}
@keyframes beat {
  0%,
  45%,
  100% {
    transform: scale(0.974);
  }
  12%,
  30% {
    transform: scale(1.012);
  }
  20% {
    transform: scale(0.989);
  }
}
@keyframes travel {
  to {
    stroke-dashoffset: -760;
  }
}
@keyframes orbit {
  to {
    transform: rotate(360deg);
  }
}
</style>
