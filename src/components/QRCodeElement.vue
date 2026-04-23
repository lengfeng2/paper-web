<template>
  <div class="qrcode-container" :style="containerStyle">
    <img
      v-if="qrCodeUrl"
      :src="qrCodeUrl"
      alt="QR Code"
      class="qrcode-image"
    />
    <div v-else class="qrcode-sim">
      <el-icon :size="32"><QRCode /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import QRCode from 'qrcode'
import type { TemplateElement } from '@/types'

const props = defineProps<{
  element: TemplateElement
  getElementContent: (element: TemplateElement) => string
}>()

const qrCodeUrl = ref<string | null>(null)

const generateQRCode = async (content: string) => {
  if (!content || content.trim() === '') {
    qrCodeUrl.value = null
    return
  }

  try {
    const dataUrl = await QRCode.toDataURL(content, {
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
    qrCodeUrl.value = dataUrl
  } catch (error) {
    console.error('Failed to generate QR code:', error)
    qrCodeUrl.value = null
  }
}

watch(
  () => props.element,
  () => {
    const content = props.getElementContent(props.element)
    generateQRCode(content)
  },
  { deep: true, immediate: true }
)

watch(
  () => props.getElementContent(props.element),
  (newContent) => {
    generateQRCode(newContent)
  }
)

onMounted(() => {
  const content = props.getElementContent(props.element)
  generateQRCode(content)
})

const containerStyle = {
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#ffffff'
}
</script>

<style scoped>
.qrcode-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border-radius: inherit;
}

.qrcode-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qrcode-sim {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
}
</style>
