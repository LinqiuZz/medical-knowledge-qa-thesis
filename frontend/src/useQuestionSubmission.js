import { nextTick, ref, shallowRef } from 'vue'
import { account, api, notice } from './service.js'
import { useQuestionAttachments } from './useQuestionAttachments.js'
import { beginQuestion, settleQuestion } from './idempotency.js'
import { triggerWaterRipple } from './webgpu/engine.js'

export function useQuestionSubmission({
  scope, q, keep, previous, mode, ctx, settings, cloud, answerPane, markInteraction,
}) {
  const submitChannel = scope.channel()
  let lastAutomatic = false
  const pending = ref(false),
    submitted = ref(''),
    result = shallowRef(null),
    error = ref(''),
    sample = ref(true),
    compared = ref(false)
  const streamed = ref({ material: '', answer: '' }),
    stage = ref('')
  function receive(event) {
    if (event.type === 'stage')
      stage.value =
        {
          retrieval: '正在选路并检索已发布资料',
          material: 'Lingshu 正在读取已授权附件',
          answer: 'Lingshu 正在生成并核对引用',
        }[event.stage] || stage.value
    if (event.type === 'progress')
      stage.value =
        event.section === 'material'
          ? event.status === 'validating'
            ? '正在校验附件教学内容'
            : '正在缓冲附件解读输出（通过校验前不展示正文）'
          : event.status === 'validating'
            ? '正在校验回答出处与内容'
            : '正在缓冲回答输出（通过校验前不展示正文）'
    if (event.type === 'delta') streamed.value[event.section] += event.text
    if (event.type === 'reset') {
      streamed.value[event.section] = ''
      if (event.notice) stage.value = event.notice
    }
  }
  function cancelActive() {
    if (!pending.value) return
    submitChannel.cancel()
    pending.value = false
    stage.value = ''
    error.value = '已停止生成，输入内容已保留。'
  }
  function retryLast() {
    return submit(submitted.value, sample.value, lastAutomatic)
  }

  const files = useQuestionAttachments({ cloud, settings, pending, cancelActive, markInteraction })
  const {
    uploading, attachments, submittedAttachments, attachError, consentState, consentPurposes,
    canConsentEmbedding, canConsentMultimodal, resetConsent, scopeOpen,
  } = files

  async function submit(text, isSample = false, automatic = false) {
    if (!automatic) markInteraction()
    if (pending.value) return
    if (uploading.value) return notice('附件仍在上传，请稍候')
    if (!text.trim()) return notice('请先输入问题')
    if (!automatic) triggerWaterRipple(window.innerWidth * 0.5, window.innerHeight * 0.36, 0.72)
    const used = attachments.value.map((item) => ({
      id: item.id,
      name: item.name,
      kind: item.kind,
      url: item.url,
      size: item.size,
      expires_at: item.expires_at,
    }))
    error.value = ''
    result.value = null
    pending.value = true
    submitted.value = text.trim()
    submittedAttachments.value = used
    sample.value = isSample
    lastAutomatic = automatic
    if (!automatic) nextTick(() => answerPane.value?.scrollIntoView({ block: 'start' }))
    const use = mode.value
    compared.value = use.startsWith('compare')
    const streaming = !automatic && !compared.value && cloud.value && settings.value.generator === 'lingshu'
    const allowEmbedding =
      !automatic &&
      used.length > 0 &&
      consentState.value === 'granted' &&
      consentPurposes.value.embedding &&
      canConsentEmbedding.value
    const allowMultimodal =
      !automatic &&
      used.length > 0 &&
      consentState.value === 'granted' &&
      consentPurposes.value.multimodal &&
      canConsentMultimodal.value
    const consentPayload = used.length
      ? {
          status:
            consentState.value === 'cancelled' || consentState.value === 'revoked'
              ? consentState.value
              : allowEmbedding || allowMultimodal
                ? 'granted'
                : 'local',
          embedding: allowEmbedding,
          multimodal: allowMultimodal,
          attachment_ids: used.map((item) => item.id),
        }
      : null
    streamed.value = { material: '', answer: '' }
    stage.value = '正在检索已发布资料'
    const turn = submitChannel.start()
    const guardedReceive = (event) => {
      if (turn.current()) receive(event)
    }
    const questionKey = beginQuestion()
    try {
      const data = await api(
        '/api/qa' +
          (use === 'compare3'
            ? '/compare?expanded=true'
            : use === 'compare'
              ? '/compare'
              : streaming
                ? '/stream'
                : ''),
        {
          question: submitted.value,
          reply_to:
            previous.value?.id && (!ctx.value || previous.value.topics.some((t) => t.id === ctx.value))
              ? previous.value.id
              : null,
          save_history: !automatic && keep.value && account.value?.role === 'user',
          mode: compared.value || ['trained', 'local'].includes(use) ? 'auto' : use,
          decision: automatic ? 'local' : use === 'trained' ? 'trained' : use === 'auto' ? 'jev' : 'local',
          context_entity: ctx.value || null,
          attachments: used.map((item) => item.id),
          ...(consentPayload ? { attachment_consent: consentPayload } : {}),
          ...settings.value,
          semantic: !automatic && cloud.value,
          rerank: !automatic && cloud.value && settings.value.rerank,
          generator:
            automatic || (!cloud.value && settings.value.generator === 'lingshu')
              ? 'extract'
              : settings.value.generator,
        },
        undefined,
        streaming ? { signal: turn.signal, receive: guardedReceive } : { signal: turn.signal },
        questionKey,
      )
      if (!turn.current()) return
      result.value = data
      const conversation = data.conversation
      if (conversation?.needs_choice) {
        previous.value = { ...previous.value, topics: conversation.topics }
        if (!q.value.trim()) q.value = submitted.value
        return
      }
      if (conversation || previous.value) ctx.value = ''
      previous.value = conversation?.topics?.length ? { ...conversation, question: submitted.value } : null
      if (!isSample && q.value.trim() === submitted.value) q.value = ''
      attachments.value = []
      attachError.value = ''
      resetConsent('local')
      scopeOpen.value = false
    } catch (e) {
      if (!turn.current()) return
      error.value = e.name === 'AbortError' ? '已停止生成，输入内容已保留。' : e.message
    } finally {
      if (turn.current()) settleQuestion()
      if (turn.current()) pending.value = false
      turn.end()
    }
  }

  return {
    files, pending, submitted, result, error, sample, compared, streamed, stage, submit, cancelActive, retryLast,
  }
}
