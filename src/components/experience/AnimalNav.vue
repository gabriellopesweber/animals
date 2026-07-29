<script setup>
defineProps({
  animals: { type: Array, required: true },
  index: { type: Number, default: 0 },
})

const emit = defineEmits(['go'])
</script>

<template>
  <nav
    class="nav"
    aria-label="Animais"
  >
    <button
      v-for="(animal, position) in animals"
      :key="animal.id"
      type="button"
      class="nav__dot"
      :class="{ 'nav__dot--active': position === index }"
      :aria-label="animal.name"
      :aria-current="position === index"
      @click="emit('go', position)"
    >
      <span class="nav__label">{{ animal.name }}</span>
    </button>
  </nav>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 50%;
  right: clamp(0.75rem, 2vw, 1.75rem);
  z-index: 10;
  display: grid;
  gap: 0.85rem;
  transform: translateY(-50%);
}

.nav__dot {
  position: relative;
  width: 0.6rem;
  height: 0.6rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  background: rgba(var(--v-theme-on-background), 0.28);
  transition: background 0.3s ease, transform 0.3s ease;
}

.nav__dot:hover {
  background: rgba(var(--v-theme-on-background), 0.55);
}

.nav__dot:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 4px;
}

.nav__dot--active {
  background: rgb(var(--v-theme-primary));
  transform: scale(1.45);
}

.nav__label {
  position: absolute;
  top: 50%;
  right: calc(100% + 0.85rem);
  padding: 0.25rem 0.6rem;
  border-radius: 0.4rem;
  font-size: 0.75rem;
  white-space: nowrap;
  transform: translateY(-50%);
  background: rgba(var(--v-theme-surface), 0.9);
  color: rgb(var(--v-theme-on-surface));
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.nav__dot:hover .nav__label,
.nav__dot:focus-visible .nav__label {
  opacity: 1;
}

@media (max-width: 600px) {
  .nav__label {
    display: none;
  }
}
</style>
