<script setup>
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import {
  ArrowRight,
  CirclePlay,
  Eye,
  EyeOff,
  LockKeyhole,
  Moon,
  ShieldCheck,
  SkipForward,
  Sun,
  UserRound,
  Activity,
} from '@lucide/vue'
import { api, authorize } from './service.js'
import Mark from './Mark.vue'
import LiquidGlass from './LiquidGlass.vue'

const props = defineProps({ quiet: Boolean, dark: Boolean })
defineEmits(['theme'])
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const seenKey = 'heartqa.rescue.seen'
const showing = ref(!props.quiet && !preference.matches && !sessionStorage.getItem(seenKey))
const film = ref(),
  progress = ref(0),
  failed = ref(false)
const registering = ref(false),
  confirmPassword = ref('')
function toggleRegister() {
  registering.value = !registering.value
  error.value = ''
  password.value = ''
  confirmPassword.value = ''
  visible.value = false
}
const user = ref(''),
  password = ref(''),
  visible = ref(false),
  error = ref(''),
  busy = ref(false)
const caption = computed(() =>
  progress.value < 0.41
    ? '夜色里，急救车出发了。'
    : progress.value < 0.8
      ? '灯光在前方亮起。'
      : '抵达医院，接力继续。',
)
let disposed = false,
  watchdog
function finish(problem = false) {
  if (!showing.value) return
  clearTimeout(watchdog)
  sessionStorage.setItem(seenKey, '1')
  failed.value = problem
  showing.value = false
  film.value?.pause()
}
function play() {
  if (!showing.value || !film.value) return
  const active = film.value
  watchdog = setTimeout(() => finish(true), 11000)
  active.play().catch(() => {
    if (film.value === active) finish(true)
  })
}
async function restart() {
  visible.value = false
  progress.value = 0
  window.scrollTo({ top: 0, behavior: 'instant' })
  showing.value = true
  await nextTick()
  play()
}
function escape(e) {
  if (e.key === 'Escape' && showing.value) finish()
}
function motion(e) {
  if (e.matches) finish()
}
onMounted(() => {
  window.addEventListener('keydown', escape)
  preference.addEventListener('change', motion)
  play()
})
onUnmounted(() => {
  disposed = true
  clearTimeout(watchdog)
  window.removeEventListener('keydown', escape)
  preference.removeEventListener('change', motion)
})
async function login() {
  if (busy.value || showing.value) return
  error.value = ''
  if (!user.value.trim()) {
    error.value = '请输入用户名'
    return
  }
  visible.value = false
  if (registering.value && password.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致'
    return
  }
  const initialHash = location.hash
  busy.value = true
  try {
    const data = await api('/api/auth/' + (registering.value ? 'register' : 'login') + '?web=true', {
      username: user.value.trim(),
      password: password.value,
    })
    if (disposed || location.hash !== initialHash) return
    if (!data.account || !data.marker) throw Error('登录未完成，请重试。')
    password.value = ''
    authorize(data)
    location.replace(data.account.role === 'admin' ? '#admin' : '#ask')
  } catch (e) {
    error.value =
      e.status === 401
        ? '用户名或密码有误，请重新输入。'
        : e.status
          ? e.message
          : '无法连接本地服务，请稍后重试。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="entrance" :class="{ playing: showing }">
    <section class="scene" :style="{ backgroundImage: 'url(/ui/rescue.webp)' }" aria-label="心知救助短片">
      <video
        v-if="showing"
        ref="film"
        muted
        playsinline
        preload="auto"
        disablepictureinpicture
        aria-label="救护车穿过夜晚的街道，抵达亮着灯的医院"
        :src="'/ui/rescue.webm'"
        @timeupdate="progress = $event.target.currentTime / ($event.target.duration || 7)"
        @ended="finish()"
        @error="finish(true)"
      ></video>
      <LiquidGlass v-else variant="login" :active="!quiet" />
      <div class="rescue-logo"><Mark />心知 <span>HeartQA</span></div>
      <div class="skip" v-if="showing">
        <a href="#ask" @click="finish()">访客进入</a>
        <button @click="finish()">跳过短片 <SkipForward :size="16" /></button>
      </div>
      <div class="scene-copy" :key="showing ? caption : 'end'">
        <div class="overline"><Activity :size="21" />{{ showing ? '急救途中' : '心电科普工作台' }}</div>
        <div class="headline">{{ showing ? caption : '守护，从读懂心跳开始。' }}</div>
      </div>
      <div v-if="showing" class="timeline">
        <span :style="{ transform: 'scaleX(' + progress + ')' }"></span>
      </div>
      <button v-else-if="!failed" class="replay" type="button" @click="restart" :disabled="busy">
        <CirclePlay :size="21" /> 重播短片 <small>00:07</small>
      </button>
    </section>
    <main class="access" v-if="!showing">
      <button class="plain theme" @click="$emit('theme')" :aria-label="dark ? '浅色模式' : '深色模式'">
        <component :is="dark ? Sun : Moon" :size="20" />
      </button>
      <div class="login-body">
        <div class="entry-badge"><ShieldCheck :size="17" />心知学习空间</div>
        <h1>{{ registering ? '创建学习账号' : '欢迎回来' }}</h1>
        <p>
          {{
            registering
              ? '注册后可在个人中心管理自己的问答记录。'
              : '登录后继续学习，或使用管理员账号维护资料。'
          }}
        </p>
        <form id="login" @submit.prevent="login">
          <label for="user">用户名</label>
          <div class="login-field">
            <UserRound :size="19" /><input
              id="user"
              v-model="user"
              required
              :maxlength="registering ? 32 : 160"
              :minlength="registering ? 2 : 1"
              autocomplete="username"
              :placeholder="registering ? '2–32 位中文、字母、数字、_ 或 -' : '请输入用户名'"
              @input="error = ''"
            />
          </div>
          <label for="pwd">密码</label>
          <div class="login-field">
            <LockKeyhole :size="19" /><input
              id="pwd"
              v-model="password"
              required
              maxlength="256"
              :type="visible ? 'text' : 'password'"
              :autocomplete="registering ? 'new-password' : 'current-password'"
              :minlength="registering ? 12 : 1"
              :placeholder="registering ? '至少 12 个字符' : '请输入密码'"
              @input="error = ''"
            />
            <button
              type="button"
              class="plain"
              :aria-label="visible ? '隐藏密码' : '显示密码'"
              @click="visible = !visible"
            >
              <component :is="visible ? EyeOff : Eye" :size="19" />
            </button>
          </div>
          <template v-if="registering">
            <label for="confirm-pwd">确认密码</label>
            <div class="login-field">
              <LockKeyhole :size="19" /><input
                id="confirm-pwd"
                v-model="confirmPassword"
                type="password"
                autocomplete="new-password"
                required
                maxlength="256"
                placeholder="请再次输入密码"
                @input="error = ''"
              />
            </div>
          </template>
          <div class="issue" role="alert" v-if="error">{{ error }}</div>
          <button class="enter" type="submit" :disabled="busy">
            {{ busy ? '请稍候…' : registering ? '注册并登录' : '登录' }} <ArrowRight :size="19" />
          </button>
        </form>
        <button type="button" class="plain register-switch" :disabled="busy" @click="toggleRegister">
          {{ registering ? '已有账号？返回登录' : '还没有账号？注册普通用户' }}
        </button>
        <div class="divider">仅浏览学习内容</div>
        <a class="guest" href="#ask">以访客身份进入问答 <ArrowRight :size="17" /></a>
      </div>
      <small class="login-foot">仅供医学科普与教学使用</small>
    </main>
  </div>
</template>

<style scoped>
.login-body .register-switch {
  margin: 12px auto 0;
  display: flex;
  font-size: 14px;
  color: var(--primary);
}
.login-body .divider {
  margin-top: 12px;
}
.entrance {
  --sheet: clamp(460px, 42vw, 750px);
  position: relative;
  display: flex;
  justify-content: flex-end;
  background: var(--paper);
  min-height: 100vh;
  min-height: 100svh;
}
.scene {
  position: absolute;
  inset: 0 var(--sheet) 0 0;
  overflow: hidden;
  background: #111533 center 68% / cover no-repeat;
  color: #fff;
  transition: right 0.82s cubic-bezier(0.22, 0.7, 0.18, 1);
}
.playing .scene {
  right: 0;
}
.scene video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 68%;
  position: absolute;
  inset: 0;
  background: #111533;
}
.scene::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(180deg, #090c2924, transparent 55%, transparent 80%, #060a284d),
    linear-gradient(110deg, #11143b3b, transparent 60%);
}
.rescue-logo,
.skip,
.replay,
.scene-copy,
.timeline {
  position: absolute;
  z-index: 1;
}
.rescue-logo,
.skip,
.replay,
.skip button,
.overline,
.entry-badge,
.login-field,
.enter,
.guest,
.divider {
  display: flex;
  align-items: center;
}
.rescue-logo {
  top: clamp(24px, 5vh, 60px);
  left: 7%;
  font-size: 24px;
  font-weight: 700;
  gap: 11px;
  line-height: 1;
}
.rescue-logo span {
  color: #cdd1ff;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.3px;
}
.scene-copy {
  top: 20%;
  left: 7%;
  animation: rise 0.68s ease both;
  text-shadow: 0 2px 22px #0d143984;
}
.overline {
  gap: 10px;
  letter-spacing: 3px;
  color: #b8f6f7;
  font-size: 14px;
  font-weight: 600;
}
.headline {
  font-size: clamp(26px, 2.55vw, 52px);
  line-height: 1.4;
  font-weight: 700;
  margin-top: 12px;
}
.playing .headline {
  font-size: clamp(26px, 3.5vw, 68px);
}
.skip {
  right: 5%;
  top: 5%;
  gap: 24px;
}
.skip a,
.scene button {
  color: #fff;
  font-size: 14px;
}
.skip button,
.replay {
  gap: 9px;
  border-radius: 30px;
  padding: 9px 17px;
  background: #12143d66;
  backdrop-filter: blur(12px);
  border: 1px solid #ffffff52;
}
.replay {
  left: 7%;
  bottom: 5%;
}
.replay small {
  color: #d4dbff;
  padding-left: 3px;
  font-variant-numeric: tabular-nums;
}
.scene button:hover {
  background: #ffffff26;
}
.timeline {
  left: 7%;
  right: 7%;
  height: 3px;
  bottom: 6%;
  background: #ffffff38;
}
.timeline span {
  display: block;
  height: 100%;
  background: #87f3f7;
  transform-origin: left;
  transition: transform 0.26s linear;
}
.access {
  position: relative;
  width: var(--sheet);
  padding: 90px 46px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-body {
  width: min(100%, 385px);
  animation: rise 0.64s 0.26s ease both;
}
.theme {
  z-index: 2;
  position: absolute;
  right: 8%;
  top: 5%;
  color: var(--muted);
}
.entry-badge {
  width: fit-content;
  background: var(--soft);
  color: var(--highlight);
  padding: 5px 11px;
  gap: 6px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
}
.access h1 {
  font-size: clamp(30px, 2.65vw, 42px);
  margin: 16px 0 6px;
  letter-spacing: 1px;
}
.access p {
  color: var(--muted);
  margin: 0 0 32px;
  font-size: 15px;
}
form label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  margin: 20px 0 8px;
  color: var(--ink);
}
.login-field {
  gap: 11px;
  color: var(--muted);
  border: 1px solid var(--line);
  border-radius: 13px;
  padding: 0 11px 0 16px;
  background: var(--shade);
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}
.login-field input {
  flex: 1;
  width: 0;
  height: 52px;
  border: none;
  padding: 0;
  box-shadow: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-size: 16px;
}
.login-field:focus-within {
  background: var(--paper);
  border-color: var(--primary);
  box-shadow: 0 0 0 4px var(--soft);
}
.login-field button {
  background: none;
}
.issue {
  margin-top: 12px;
  font-size: 14px;
  color: #d14757;
}
:global([data-theme='night'] .entrance .issue) {
  color: #ffa5ac;
}
.enter,
.guest {
  width: 100%;
  justify-content: center;
  gap: 12px;
  border-radius: 13px;
  font-weight: 600;
}
.enter,
.enter:hover {
  margin-top: 30px;
  height: 52px;
  background: linear-gradient(110deg, #6662ed, #5248d8);
  border: none;
  color: white;
  font-size: 16px;
  box-shadow: 0 7px 20px #5146d42c;
}
.enter:hover {
  filter: brightness(1.07);
}
.enter svg,
.guest svg {
  transition: transform 0.2s;
}
.enter:hover svg,
.guest:hover svg {
  transform: translateX(4px);
}
.divider {
  color: var(--muted);
  gap: 14px;
  font-size: 13px;
  margin: 26px 0 18px;
}
.divider:before,
.divider:after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--line);
}
.guest {
  height: 48px;
  border: 1px solid var(--line);
  color: var(--primary);
}
.guest:hover {
  background: var(--soft);
  text-decoration: none;
}
.login-foot {
  position: absolute;
  bottom: 4%;
  font-size: 12px;
  color: var(--muted);
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(13px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (max-width: 850px), (max-aspect-ratio: 4/5) {
  .entrance {
    display: block;
  }
  .scene {
    position: relative;
    inset: auto;
    height: clamp(205px, 34svh, 365px);
    background-position: center 69%;
    transition: height 0.65s cubic-bezier(0.22, 0.7, 0.18, 1);
  }
  .playing .scene {
    height: 100vh;
    height: 100svh;
    background: #111533;
  }
  .playing video {
    object-fit: cover;
    object-position: 50% 65%;
  }
  .rescue-logo {
    top: 18px;
    left: 5%;
    gap: 7px;
    font-size: 19px;
  }
  .rescue-logo svg {
    width: 32px;
    height: 32px;
  }
  .rescue-logo span {
    font-size: 13px;
  }
  .scene-copy {
    display: none;
  }
  .playing .scene-copy {
    display: block;
    left: 6%;
    top: 18%;
  }
  .playing .headline {
    font-size: clamp(21px, 6vw, 34px);
  }
  .skip {
    top: 18px;
    gap: 13px;
  }
  .skip button,
  .replay {
    font-size: 12px;
    padding: 6px 11px;
    gap: 6px;
  }
  .skip a {
    font-size: 13px;
  }
  .replay {
    top: 18px;
    right: 5%;
    left: auto;
    bottom: auto;
  }
  .replay small {
    display: none;
  }
  .access {
    width: 100%;
    padding: 28px 7% 58px;
  }
  .theme {
    top: 22px;
    right: 6%;
  }
  .access h1 {
    font-size: 28px;
    margin-top: 10px;
  }
  .access p {
    font-size: 14px;
    margin-bottom: 16px;
  }
  .login-field input {
    height: 46px;
  }
  form label {
    margin-top: 13px;
  }
  .enter {
    margin-top: 21px;
  }
  .divider {
    margin: 17px 0 12px;
  }
  .login-foot {
    bottom: 15px;
  }
}
@media (max-aspect-ratio: 3/4) {
  .playing .scene video {
    height: 76%;
    top: 16%;
    object-position: 48% center;
    mask-image: linear-gradient(transparent, black 17%, black 87%, transparent);
  }
  .playing .scene-copy {
    top: 13%;
  }
}
@media (max-width: 370px) {
  .rescue-logo span {
    display: none;
  }
}
@media (max-height: 520px) and (orientation: landscape) {
  .playing .scene-copy {
    top: 26%;
  }
  .playing .headline {
    font-size: 22px;
  }
}
</style>
