<script setup>
defineProps({ modelValue: { type: String, required: true } });
const emit = defineEmits(['update:modelValue']);
</script>

<template>
  <label>
    Название лампы
    <input type="search" placeholder="Например, Лайм" :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)" />
  </label>
</template>
