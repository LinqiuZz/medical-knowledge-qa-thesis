<script setup>
import { ProgressRoot, ProgressIndicator, TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import {
  ArrowRight,
  CirclePlay,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  SkipForward,
  Sun,
  UserRound,
  Activity,
} from '@lucide/vue'
import { OTPInput, REGEXP_ONLY_DIGITS } from 'vue-input-otp'
import { api, authorize } from './service.js'
import Mark from './Mark.vue'
import LiquidGlass from './LiquidGlass.vue'
import Tip from './Tip.vue'

const props = defineProps({ quiet: Boolean, dark: Boolean })
defineEmits(['theme'])
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const seenKey = 'heartqa.rescue.seen'
const showing = ref(!props.quiet && !preference.matches && !sessionStorage.getItem(seenKey))
const transitioned = ref(false)
const film = ref(),
  timelineBar = ref(),
  stage = ref(0),
  failed = ref(false)
const mode = ref('login') // 'login' | 'register' | 'reset'
const email = ref(''),
  emailCode = ref(''),
  otpInput = ref(null),
  codeSending = ref(false),
  codeState = ref('idle'), // 'idle' | 'sent' | 'failed'
  codeTitle = ref('通过邮箱获取 6 位验证码'),
  codeSub = ref('10 分钟内有效，支持整段粘贴自动填充'),
  cooldownLeft = ref(0),
  successOpen = ref(false),
  successTitle = ref('登录成功')
const cooldownMap = new Map()
let cooldownTimer = 0

function syncCooldown() {
  const key = email.value.trim().toLowerCase() + ':' + (mode.value === 'reset' ? 'reset' : 'register')
  const exp = cooldownMap.get(key) || 0
  const left = Math.max(0, Math.ceil((exp - Date.now()) / 1000))
  cooldownLeft.value = left
  return left > 0
}

function switchMode(next) {
  if (busy.value) return
  mode.value = next
  error.value = ''
  password.value = ''
  confirmPassword.value = ''
  emailCode.value = ''
  visible.value = false
  if (!syncCooldown()) {
    codeState.value = 'idle'
    codeTitle.value = '通过邮箱获取 6 位验证码'
    codeSub.value = '10 分钟内有效，支持整段粘贴自动填充'
  }
}

function onEmailChange() {
  error.value = ''
  if (!syncCooldown()) {
    codeState.value = 'idle'
    codeTitle.value = '邮箱已更改，请重新获取验证码'
    codeSub.value = '冷却时间按邮箱独立计算，新邮箱可立即发送'
  }
}

async function sendCode() {
  if (codeSending.value || cooldownLeft.value > 0) return
  const addr = email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) {
    codeState.value = 'failed'
    codeTitle.value = '邮箱格式有误'
    codeSub.value = '请输入有效的电子邮箱地址（如 name@example.com）'
    return
  }
  codeSending.value = true
  codeState.value = 'idle'
  codeTitle.value = '正在发送验证码…'
  codeSub.value = '请稍候片刻'
  error.value = ''
  const purpose = mode.value === 'reset' ? 'reset' : 'register'
  try {
    const res = await api('/api/auth/email-code', { email: addr, purpose })
    const cd = Number(res.cooldown_seconds) || 60
    cooldownMap.set(addr.toLowerCase() + ':' + purpose, Date.now() + cd * 1000)
    codeState.value = 'sent'
    codeTitle.value = res.message || `验证码已发送至 ${addr}`
    codeSub.value = res.preview_code
      ? `本地教学模式 · 测试验证码：${res.preview_code}（10 分钟内有效，可直接输入或粘贴）`
      : '10 分钟内有效，没收到请查看垃圾邮件'
    syncCooldown()
    clearInterval(cooldownTimer)
    cooldownTimer = setInterval(() => {
      if (!syncCooldown()) clearInterval(cooldownTimer)
    }, 500)
    await nextTick()
    otpInput.value?.$el?.focus()
  } catch (e) {
    codeState.value = 'failed'
    codeTitle.value = '验证码发送失败'
    codeSub.value = e.message || '请稍后重试'
  } finally {
    codeSending.value = false
  }
}

const confirmPassword = ref('')
const user = ref(''),
  password = ref(''),
  visible = ref(false),
  error = ref(''),
  busy = ref(false)
const captions = ['夜色里，急救车出发了。', '灯光在前方亮起。', '抵达医院，接力继续。']
const caption = computed(() => captions[stage.value] || captions[0])
let disposed = false,
  watchdog,
  filmStart = 0,
  lastPosition = 0,
  timelineAnim,
  posterPreloaded = false

function preloadPoster() {
  if (posterPreloaded) return
  posterPreloaded = true
  const img = new Image()
  img.decoding = 'async'
  img.src = '/ui/rescue.webp'
}
function stopTimeline() {
  if (timelineAnim) {
    timelineAnim.cancel()
    timelineAnim = null
  }
}
function syncTimeline(playingNow) {
  const bar = timelineBar.value
  const video = film.value
  if (!bar || !video || !showing.value) return
  const durationMs = ((Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 7) || 7) * 1000
  const currentMs = Math.max(0, Math.min(durationMs, (video.currentTime || 0) * 1000))
  if (typeof bar.animate === 'function') {
    if (!timelineAnim) {
      timelineAnim = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
        duration: durationMs,
        easing: 'linear',
        fill: 'forwards',
      })
    } else if (timelineAnim.effect?.getTiming().duration !== durationMs) {
      timelineAnim.effect.updateTiming({ duration: durationMs })
    }
    timelineAnim.playbackRate = video.playbackRate || 1
    timelineAnim.currentTime = currentMs
    if (playingNow && !video.paused && !video.ended) timelineAnim.play()
    else timelineAnim.pause()
  } else {
    bar.style.transform = `scaleX(${currentMs / durationMs})`
  }
}
function onPlaying() {
  syncTimeline(true)
  preloadPoster()
}
function onWaiting() {
  timelineAnim?.pause()
}
// Slow decoding may take longer than the seven-second clip. Only forward
// progress renews the stall timer, and even a trickle cannot block sign-in.
function watchPlayback(idleMs) {
  clearTimeout(watchdog)
  const remaining = 25000 - (performance.now() - filmStart)
  watchdog = setTimeout(() => finish(true), Math.max(0, Math.min(idleMs, remaining)))
}
function onTimeUpdate(e) {
  const video = e.target
  if (!showing.value || video !== film.value) return
  if (video.currentTime > lastPosition) {
    lastPosition = video.currentTime
    watchPlayback(5000)
  }
  const ratio = video.currentTime / (video.duration || 7)
  const next = ratio < 0.41 ? 0 : ratio < 0.8 ? 1 : 2
  if (next !== stage.value) stage.value = next
  if (!timelineAnim && timelineBar.value) syncTimeline(!video.paused && !video.ended)
}
function finish(problem = false) {
  if (!showing.value) return
  clearTimeout(watchdog)
  stopTimeline()
  sessionStorage.setItem(seenKey, '1')
  failed.value = problem
  transitioned.value = !problem && !props.quiet && !preference.matches
  showing.value = false
  film.value?.pause()
}
function play() {
  if (!showing.value || !film.value) return
  const active = film.value
  stopTimeline()
  filmStart = performance.now()
  lastPosition = 0
  watchPlayback(11000)
  active.play().catch(() => {
    if (film.value === active) finish(true)
  })
}
async function restart() {
  visible.value = false
  stage.value = 0
  transitioned.value = false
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
  stopTimeline()
  clearInterval(cooldownTimer)
  window.removeEventListener('keydown', escape)
  preference.removeEventListener('change', motion)
})
async function login() {
  if (busy.value || showing.value) return
  error.value = ''
  visible.value = false
  if (mode.value !== 'reset' && !user.value.trim()) {
    error.value = '请输入用户名'
    return
  }
  if (mode.value !== 'login') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      error.value = '请输入有效的绑定邮箱'
      return
    }
    if (emailCode.value.length !== 6) {
      error.value = '请输入完整的 6 位邮箱验证码'
      return
    }
    if (password.value !== confirmPassword.value) {
      error.value = '两次输入的密码不一致'
      return
    }
  }
  const initialHash = location.hash
  busy.value = true
  try {
    if (mode.value === 'reset') {
      await api('/api/auth/reset-password', {
        email: email.value.trim(),
        email_code: emailCode.value,
        new_password: password.value,
      })
      if (disposed) return
      successTitle.value = '密码已重置，请使用新密码登录'
      successOpen.value = true
      setTimeout(() => {
        if (disposed) return
        successOpen.value = false
        switchMode('login')
      }, props.quiet || preference.matches ? 400 : 1200)
      return
    }
    const payload =
      mode.value === 'register'
        ? {
            username: user.value.trim(),
            password: password.value,
            email: email.value.trim(),
            email_code: emailCode.value,
          }
        : {
            username: user.value.trim(),
            password: password.value,
          }
    const data = await api('/api/auth/' + (mode.value === 'register' ? 'register' : 'login') + '?web=true', payload)
    if (disposed || location.hash !== initialHash) return
    if (!data.account || !data.marker) throw Error('登录未完成，请重试。')
    password.value = ''
    authorize(data)
    successTitle.value = mode.value === 'register' ? '邮箱验证通过，注册成功' : '登录成功'
    successOpen.value = true
    const targetHash = data.account.role === 'admin' ? '#admin' : '#ask'
    setTimeout(() => {
      if (!disposed) location.replace(targetHash)
    }, props.quiet || preference.matches ? 350 : 950)
  } catch (e) {
    error.value =
      e.status === 401
        ? '用户名/邮箱或密码有误，请重新输入。'
        : e.status
          ? e.message
          : '无法连接本地服务，请稍后重试。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="entrance" :class="{ playing: showing, transitioned }">
    <section class="scene" aria-label="心知救助短片">
      <video
        v-if="showing"
        ref="film"
        muted
        playsinline
        preload="auto"
        disablepictureinpicture
        aria-label="救护车穿过夜晚的街道，抵达亮着灯的医院"
        :src="'/ui/rescue.webm'"
        @loadedmetadata="syncTimeline(false)"
        @playing="onPlaying"
        @waiting="onWaiting"
        @pause="onWaiting"
        @ratechange="syncTimeline(true)"
        @timeupdate="onTimeUpdate"
        @ended="finish()"
        @error="finish(true)"
      ></video>
      <template v-else>
        <img class="scene-poster" :src="'/ui/rescue.webp'" alt="" decoding="async" />
        <LiquidGlass variant="login" :active="!quiet" />
      </template>
      <div class="rescue-logo"><Mark />心知 <span>HeartQA</span></div>
      <div class="skip" v-if="showing">
        <a href="#ask" @click="finish()">访客进入</a>
        <button @click="finish()">跳过短片 <SkipForward :size="16" /></button>
      </div>
      <div class="scene-copy">
        <div class="overline"><Activity :size="21" />{{ showing ? '急救途中' : '心电科普工作台' }}</div>
        <div class="headline" :key="showing ? stage : 'end'">
          {{ showing ? caption : '守护，从读懂心跳开始。' }}
        </div>
      </div>
      <div v-if="showing" class="timeline">
        <span ref="timelineBar"></span>
      </div>
      <button v-else-if="!failed" class="replay" type="button" @click="restart" :disabled="busy">
        <CirclePlay :size="21" /> 重播短片 <small>00:07</small>
      </button>
    </section>
    <main class="access" v-if="!showing" :class="{ extended: mode !== 'login' }">
      <Tip :text="dark ? '浅色模式' : '深色模式'">
        <button class="plain theme" @click="$emit('theme')" :aria-label="dark ? '浅色模式' : '深色模式'">
          <component :is="dark ? Sun : Moon" :size="20" />
        </button>
      </Tip>
      <TabsRoot class="login-body" :model-value="mode" activation-mode="manual" @update:model-value="switchMode">
        <div class="entry-badge"><ShieldCheck :size="17" />心知学习空间</div>
        <TabsList class="auth-seg" aria-label="认证方式">
          <TabsIndicator class="auth-seg-thumb" />
          <TabsTrigger value="login" :disabled="busy">登录</TabsTrigger>
          <TabsTrigger value="register" :disabled="busy">邮箱注册</TabsTrigger>
          <TabsTrigger value="reset" :disabled="busy">找回密码</TabsTrigger>
        </TabsList>
        <TabsContent :key="mode" :value="mode" tabindex="-1">
          <h1>{{ mode === 'register' ? '创建学习账号' : mode === 'reset' ? '通过邮箱重置密码' : '欢迎回来' }}</h1>
          <p>
            {{
              mode === 'register'
                ? '验证邮箱后，可保存和管理问答记录。'
                : mode === 'reset'
                  ? '验证注册邮箱后，设置新密码。'
                  : '使用用户名或绑定邮箱登录，管理员也从这里进入。'
            }}
          </p>
          <form id="login" @submit.prevent="login">
            <template v-if="mode !== 'reset'">
              <label for="user">{{ mode === 'login' ? '用户名或邮箱' : '用户名' }}</label>
              <div class="login-field">
                <UserRound :size="19" /><input
                  id="user"
                  v-model="user"
                  required
                  :maxlength="mode === 'register' ? 32 : 160"
                  :minlength="mode === 'register' ? 2 : 1"
                  autocomplete="username"
                  :placeholder="mode === 'register' ? '2–32 位中文、字母、数字、_ 或 -' : '请输入用户名或绑定邮箱'"
                  @input="error = ''"
                />
              </div>
            </template>
            <template v-if="mode !== 'login'">
              <label for="email">绑定邮箱</label>
              <div class="login-field">
                <Mail :size="19" /><input
                  id="email"
                  v-model="email"
                  type="email"
                  required
                  maxlength="160"
                  autocomplete="email"
                  placeholder="name@example.com"
                  @input="onEmailChange"
                />
              </div>
              <label for="email-otp">邮箱验证码</label>
              <div class="code-card" :class="codeState" role="status" aria-live="polite">
                <div class="code-card-info">
                  <strong>{{ codeTitle }}</strong>
                  <span>{{ codeSub }}</span>
                </div>
                <button
                  type="button"
                  class="code-send-btn"
                  :disabled="codeSending || cooldownLeft > 0"
                  @click="sendCode"
                >
                  {{ codeSending ? '发送中…' : cooldownLeft > 0 ? cooldownLeft + 's 后重发' : '发送验证码' }}
                </button>
                <ProgressRoot v-if="cooldownLeft" class="code-bar" :model-value="cooldownLeft" :max="60"
                  aria-label="重新发送等待时间" :get-value-label="seconds => seconds + ' 秒'">
                  <ProgressIndicator as="i" :style="{ width: (cooldownLeft / 60) * 100 + '%' }" />
                </ProgressRoot>
              </div>
              <OTPInput
                ref="otpInput"
                id="email-otp"
                v-model="emailCode"
                :maxlength="6"
                :pattern="REGEXP_ONLY_DIGITS"
                aria-label="6 位邮箱验证码"
                container-class="otp-grid"
                @input="error = ''"
              >
                <template #default="{ slots }">
                  <div
                    v-for="(slot, idx) in slots"
                    :key="idx"
                    class="otp-box"
                    :class="{ filled: Boolean(slot.char), active: slot.isActive }"
                  >
                    {{ slot.char || '' }}
                  </div>
                </template>
              </OTPInput>
            </template>
            <label for="pwd">{{ mode === 'reset' ? '新密码' : '密码' }}</label>
            <div class="login-field">
              <LockKeyhole :size="19" /><input
                id="pwd"
                v-model="password"
                required
                maxlength="256"
                :type="visible ? 'text' : 'password'"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                :minlength="mode === 'login' ? 1 : 12"
                :placeholder="mode === 'login' ? '请输入密码' : '至少 12 个字符'"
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
            <template v-if="mode !== 'login'">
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
              {{
                busy
                  ? '请稍候…'
                  : mode === 'register'
                    ? '验证邮箱并注册'
                    : mode === 'reset'
                      ? '重置密码'
                      : '登录'
              }}
              <ArrowRight :size="19" />
            </button>
          </form>
        </TabsContent>
        <div class="divider">仅浏览学习内容</div>
        <a class="guest" href="#ask">以访客身份进入问答 <ArrowRight :size="17" /></a>
        <div v-if="successOpen" class="auth-success" role="status">
          <svg class="ok-mark" width="58" height="58" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="26" stroke="#16a34a" stroke-width="3.5" />
            <path d="M21 33 L29 41 L44 25" stroke="#16a34a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <strong>{{ successTitle }}</strong>
        </div>
      </TabsRoot>
      <small class="login-foot">仅供医学科普与教学使用</small>
    </main>
  </div>
</template>

<style scoped>
.login-body {
  position: relative;
}
.auth-seg {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 4px;
  margin: 14px 0 18px;
  border-radius: 14px;
  background: var(--shade);
  border: 1px solid var(--line);
}
.auth-seg-thumb {
  position: absolute;
  top: 4px;
  left: 0;
  width: var(--reka-tabs-indicator-size);
  transform: translateX(var(--reka-tabs-indicator-position));
  height: calc(100% - 8px);
  border-radius: 10px;
  background: var(--paper-solid, var(--paper));
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}
.auth-seg button {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  height: 34px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}
.auth-seg button[data-state='active'] {
  color: var(--ink);
}
.code-card {
  position: relative;
  overflow: hidden;
  border-radius: 13px;
  padding: 11px 12px 13px;
  margin-bottom: 10px;
  background: var(--soft);
  border: 1px solid color-mix(in srgb, var(--primary) 22%, transparent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.code-card.sent {
  background: var(--mint);
  border-color: color-mix(in srgb, var(--green) 35%, transparent);
}
.code-card.failed {
  background: rgba(220, 38, 38, 0.08);
  border-color: rgba(220, 38, 38, 0.3);
}
.code-card-info {
  min-width: 0;
}
.code-card-info strong {
  display: block;
  font-size: 12.5px;
  color: var(--ink);
  word-break: break-all;
}
.code-card-info span {
  display: block;
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
}
.code-send-btn {
  flex: none;
  padding: 6px 11px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent);
  color: var(--primary);
  background: var(--paper-solid, var(--paper));
}
.code-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: color-mix(in srgb, var(--primary) 12%, transparent);
}
.code-bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--teal));
  transition: width 0.25s linear;
}
:deep(.otp-grid) {
  position: relative;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 7px;
  margin-bottom: 12px;
}
.otp-box {
  height: 46px;
  border-radius: 11px;
  border: 1.5px solid var(--line);
  background: var(--paper-solid, var(--paper));
  display: grid;
  place-items: center;
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
  transition: border-color 0.18s, box-shadow 0.18s;
}
.otp-box.filled {
  border-color: var(--primary);
}
.otp-box.active {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 22%, transparent);
}
.auth-success {
  position: absolute;
  inset: -12px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--paper-solid, var(--paper)) 95%, transparent);
  backdrop-filter: blur(22px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  z-index: 8;
}
.auth-success strong {
  font-size: 18px;
  color: var(--ink);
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
  overflow-x: clip;
}
.scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #111533;
  color: #fff;
  contain: layout style paint;
}
.scene video,
.scene-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 68%;
  position: absolute;
  inset: 0;
  background: #111533;
}
.scene video {
  transform: translateZ(0);
  backface-visibility: hidden;
}
.scene-poster {
  pointer-events: none;
  transform: translate3d(calc(var(--sheet) * -0.5), 0, 0);
}
.transitioned .scene-poster {
  animation: scene-shift 0.82s cubic-bezier(0.22, 0.7, 0.18, 1) both;
}
.entrance:not(.playing) .scene::after {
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
  max-width: calc(100% - var(--sheet) - 10%);
  text-shadow: 0 2px 18px #0d143984;
  contain: layout style;
}
.playing .scene-copy {
  max-width: 86%;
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
  animation: rise 0.56s ease both;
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
  background: rgba(18, 20, 61, 0.78);
  border: 1px solid #ffffff47;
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
  background: rgba(34, 38, 92, 0.88);
}
.timeline {
  left: 7%;
  right: 7%;
  height: 3px;
  bottom: 6%;
  background: #ffffff38;
  contain: strict;
}
.timeline span {
  display: block;
  height: 100%;
  background: #87f3f7;
  transform-origin: left;
  transform: scaleX(0);
  will-change: transform;
}
.access {
  position: relative;
  z-index: 2;
  width: var(--sheet);
  padding: 58px 40px 66px;
  background: var(--paper);
  display: flex;
  align-items: center;
  justify-content: center;
}
.transitioned .access {
  animation: sheet-in 0.82s cubic-bezier(0.22, 0.7, 0.18, 1) both;
}
.login-body {
  width: min(100%, 430px);
  animation: rise 0.64s 0.2s ease both;
}
.theme {
  z-index: 2;
  position: absolute;
  right: 6%;
  top: 24px;
  color: var(--muted);
}
.entry-badge {
  width: fit-content;
  background: var(--soft);
  color: var(--primary);
  padding: 5px 11px;
  gap: 6px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
}
.access h1 {
  font-size: 30px;
  margin: 16px 0 6px;
  letter-spacing: 1px;
}
.access p {
  color: var(--muted);
  margin: 0 0 22px;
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
  background: #0066cc;
  border: none;
  color: white;
  font-size: 16px;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--primary) 18%, transparent);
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
  bottom: 22px;
  font-size: 12px;
  color: var(--muted);
}
/* Keep the verification code, passwords and submit action in one reading flow. */
.extended .auth-seg {
  margin: 10px 0;
}
.extended h1 {
  font-size: 24px;
  margin: 8px 0 4px;
}
.extended p {
  font-size: 14px;
  margin-bottom: 10px;
}
.extended form label {
  margin: 10px 0 4px;
}
.extended .login-field input {
  height: 42px;
}
.extended .code-card {
  padding: 8px 10px;
  margin-bottom: 7px;
}
.extended .code-card-info {
  overflow-wrap: anywhere;
}
.extended .otp-box {
  height: 42px;
}
.extended .enter {
  height: 46px;
  margin-top: 16px;
}
.extended .divider {
  margin: 14px 0 10px;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translate3d(0, 13px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes sheet-in {
  from {
    transform: translate3d(100%, 0, 0);
  }
  to {
    transform: none;
  }
}
@keyframes scene-shift {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(calc(var(--sheet) * -0.5), 0, 0);
  }
}
@media (max-width: 850px), (max-aspect-ratio: 4/5) {
  .entrance {
    display: block;
  }
  .scene {
    position: relative;
    inset: auto;
    height: clamp(122px, 19svh, 195px);
  }
  .scene-poster {
    object-position: center 69%;
    transform: none;
  }
  .transitioned .scene-poster {
    animation: none;
  }
  .playing .scene {
    position: fixed;
    inset: 0;
    height: 100vh;
    height: 100svh;
    z-index: 10;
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
    max-width: 88%;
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
    padding: 18px 5% 48px;
  }
  .transitioned .access {
    animation: rise 0.45s cubic-bezier(0.22, 0.7, 0.18, 1) both;
  }
  .theme {
    top: 14px;
    right: 5%;
  }
  .access h1 {
    font-size: 25px;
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
@media (max-width: 850px), (max-aspect-ratio: 4/5) {
  .entrance:not(.playing):has(.extended) .scene {
    height: 86px;
  }
  .entrance:not(.playing):has(.extended) .scene::after {
    background: linear-gradient(90deg, #071736c9, #07173633 70%);
  }
  .entrance:not(.playing) .access {
    min-height: calc(100svh - clamp(122px, 19svh, 195px));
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
