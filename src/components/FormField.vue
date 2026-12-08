<script setup>
defineProps({ id: String, label: String, type: { type: String, default: 'text' },
  error: String, autocomplete: String, maxlength: Number });
const value = defineModel({ type: String, required: true });
</script>

<template>
  <div>
    <label :for="id">{{ label }}</label>
    <input :id="id" :type="type" :autocomplete="autocomplete" :maxlength="maxlength"
      v-model="value" required :aria-invalid="Boolean(error)" :aria-describedby="error ? id + '-error' : undefined" />
    <p v-if="error" :id="id + '-error'" class="field-error">{{ error }}</p>
  </div>
</template>
