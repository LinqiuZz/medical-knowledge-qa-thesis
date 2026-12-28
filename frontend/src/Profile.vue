<script setup>
import { ref, onMounted } from 'vue'
import { CollapsibleRoot, CollapsibleTrigger, CollapsibleContent } from 'reka-ui'
import { ChevronDown, ArrowRight, History, UserRound, ShieldCheck, KeyRound, LogOut } from '@lucide/vue'
import { account, api, authorize, fail, notice, signOut } from './service.js'
import './personal.css'
import './learning.css'
const person = account.value
const nickname = ref(person.nickname),
  current = ref(''),
  password = ref(''),
  confirm = ref('')
const recent = ref(null),
  busy = ref(false),
  issue = ref('')
onMounted(async () => {
  if (person.role !== 'user') return
  try {
    recent.value = await api('/api/history?limit=3')
  } catch (e) {
    fail(e)
  }
})
async function update(action) {
  if (busy.value) return
  busy.value = true
  issue.value = ''
  try {
    if (action === 'logout') {
      await signOut()
      return
    }
    if (action === 'nickname') {
      if (!nickname.value.trim()) throw Error('请填写昵称')
      const saved = await api('/api/auth/me', { nickname: nickname.value.trim() }, 'PATCH')
      if (account.value?.username === person.username) {
        account.value = saved
        nickname.value = saved.nickname
        notice('昵称已更新')
      }
      return
    }
    if (password.value !== confirm.value) throw Error('两次输入的新密码不一致')
    await api('/api/auth/password', {
      current_password: current.value,
      new_password: password.value,
    })
    authorize(null)
    location.replace('/#login')
  } catch (e) {
    issue.value = e.message
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="learning-page personal stack" v-if="account">
    <div class="profile-head panel">
      <div class="avatar">{{ Array.from(account.nickname)[0] }}</div>
      <div class="who">
        <h1>{{ account.nickname }}</h1>
        <div class="row">
          <span><ShieldCheck :size="14" /> {{ account.role === 'user' ? '普通用户' : '管理员' }}</span
          ><small>@{{ account.username }}</small>
        </div>
      </div>
      <button :disabled="busy" @click="update('logout')"><LogOut :size="16" />退出登录</button>
    </div>
    <div class="personal-grid">
      <div class="stack">
        <form class="panel" @submit.prevent="update('nickname')">
          <h2><UserRound />个人资料</h2>
          <label
            >昵称<input id="nickname" v-model="nickname" autocomplete="nickname" required maxlength="32"
          /></label>
          <div class="spread">
            <small class="muted">{{
              account.created_at
                ? '加入于 ' + new Date(account.created_at * 1000).toLocaleDateString('zh-CN')
                : '本机维护账号'
            }}</small>
            <button class="primary" :disabled="busy || nickname.trim() === account.nickname">保存昵称</button>
          </div>
        </form>
        <section class="panel" v-if="account.role === 'user'">
          <div class="spread">
            <h2><History />最近问答</h2>
            <a href="#history">全部记录 {{ recent?.total }} →</a>
          </div>
          <template v-if="recent">
            <a class="recent" v-for="item of recent.items" :key="item.id" :href="'#history/' + item.id"
              ><span>{{ item.question }}</span
              ><ArrowRight :size="16"
            /></a>
            <p v-if="!recent.total" class="muted">还没有保存过问答。<a href="#ask">开始提问 →</a></p>
          </template>
        </section>
        <a v-else class="panel spread" href="#admin">进入资料维护<ArrowRight /></a>
      </div>
      <CollapsibleRoot class="panel security" default-open>
        <h2>
          <CollapsibleTrigger class="learning-toggle"><KeyRound />修改密码<ChevronDown /></CollapsibleTrigger>
        </h2>
        <CollapsibleContent as-child>
          <form @submit.prevent="update('password')">
            <label
              >当前密码<input
                type="password"
                id="old-password"
                autocomplete="current-password"
                v-model="current"
                maxlength="256"
                required
            /></label>
            <label
              >新密码<input
                type="password"
                id="new-password"
                autocomplete="new-password"
                v-model="password"
                placeholder="至少 12 个字符"
                minlength="12"
                maxlength="256"
                required
            /></label>
            <label
              >确认新密码<input
                type="password"
                id="repeat-password"
                autocomplete="new-password"
                v-model="confirm"
                maxlength="256"
                required
            /></label>
            <p class="muted">修改成功后，所有设备都需要重新登录。</p>
            <button class="primary" :disabled="busy">更新密码并退出</button>
          </form>
        </CollapsibleContent>
      </CollapsibleRoot>
    </div>
    <p role="alert" v-if="issue">{{ issue }}</p>
  </div>
</template>
