<script setup>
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
import { api, authorize } from './service.js'
import Mark from './Mark.vue'

const props = defineProps({ quiet: Boolean, dark: Boolean })
defineEmits(['theme'])
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const seenKey = 'heartqa.rescue.seen'
const showing = ref(!props.quiet && !preference.matches && !sessionStorage.getItem(seenKey))
const film = ref(),
  progress = ref(0),
  failed = ref(false)
const mode = ref('login') // 'login' | 'register' | 'reset'
const modeIndex = computed(() => (mode.value === 'login' ? 0 : mode.value === 'register' ? 1 : 2))
const email = ref(''),
  emailCode = ref(''),
  otpInput = ref(null),
  otpFocused = ref(false),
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

function onOtpInput(e) {
  const clean = (e.target.value || '').replace(/\D/g, '').slice(0, 6)
  emailCode.value = clean
  if (e.target.value !== clean) e.target.value = clean
  error.value = ''
}

function onOtpPaste(e) {
  e.preventDefault()
  const text = (e.clipboardData || window.clipboardData)?.getData('text') || ''
  emailCode.value = text.replace(/\D/g, '').slice(0, 6)
  error.value = ''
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
    otpInput.value?.focus()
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
        <div class="auth-seg" role="tablist" aria-label="认证方式">
          <div class="auth-seg-thumb" :style="{ transform: 'translateX(' + modeIndex * 100 + '%)' }"></div>
          <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ on: mode === 'login' }" @click="switchMode('login')">登录</button>
          <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ on: mode === 'register' }" @click="switchMode('register')">邮箱注册</button>
          <button type="button" role="tab" :aria-selected="mode === 'reset'" :class="{ on: mode === 'reset' }" @click="switchMode('reset')">找回密码</button>
        </div>
        <h1>{{ mode === 'register' ? '创建学习账号' : mode === 'reset' ? '通过邮箱重置密码' : '欢迎回来' }}</h1>
        <p>
          {{
            mode === 'register'
              ? '绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。'
              : mode === 'reset'
                ? '输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。'
                : '使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。'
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
              <div class="code-bar"><i :style="{ width: (cooldownLeft / 60) * 100 + '%' }"></i></div>
            </div>
            <div class="otp-grid">
              <input
                ref="otpInput"
                id="email-otp"
                class="otp-hidden"
                :value="emailCode"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="12"
                aria-label="6 位邮箱验证码"
                @input="onOtpInput"
                @paste="onOtpPaste"
                @focus="otpFocused = true"
                @blur="otpFocused = false"
              />
              <div
                v-for="idx in 6"
                :key="idx"
                class="otp-box"
                :class="{
                  filled: Boolean(emailCode[idx - 1]),
                  active:
                    otpFocused &&
                    (idx - 1 === emailCode.length || (emailCode.length === 6 && idx === 6)),
                }"
              >
                {{ emailCode[idx - 1] || '' }}
              </div>
            </div>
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
        <div class="divider">仅浏览学习内容</div>
        <a class="guest" href="#ask">以访客身份进入问答 <ArrowRight :size="17" /></a>
        <div v-if="successOpen" class="auth-success" role="status">
          <svg class="ok-mark" width="58" height="58" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="26" stroke="#16a34a" stroke-width="3.5" />
            <path d="M21 33 L29 41 L44 25" stroke="#16a34a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <strong>{{ successTitle }}</strong>
        </div>
      </div>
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
  left: 4px;
  width: calc((100% - 8px) / 3);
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
.auth-seg button.on {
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
.otp-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 7px;
  margin-bottom: 12px;
}
.otp-hidden {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  cursor: text;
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
