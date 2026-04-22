<template>
  <div class="app-container">
    <Header />
    <div class="main-content">
      <Sidebar />
      <div class="canvas-container">
        <Canvas />
      </div>
      <PropertiesPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import Header from '@/components/Header.vue'
import Sidebar from '@/components/Sidebar.vue'
import Canvas from '@/components/Canvas.vue'
import PropertiesPanel from '@/components/PropertiesPanel.vue'
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.canvas-container {
  flex: 1;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
}
</style>
