<script setup>
defineProps({
  animal: { type: Object, required: true },
  active: { type: Boolean, default: false },
})
</script>

<template>
  <article
    class="card"
    :class="{ 'card--active': active }"
    :aria-hidden="!active"
  >
    <p class="card__chapter">
      {{ animal.chapter }}
    </p>

    <h2 class="card__name">
      {{ animal.name }}
    </h2>

    <p class="card__scientific">
      {{ animal.scientificName }}
    </p>

    <p class="card__habitat">
      {{ animal.habitat }}
    </p>

    <ul class="card__facts">
      <li
        v-for="fact in animal.facts"
        :key="fact"
      >
        {{ fact }}
      </li>
    </ul>
  </article>
</template>

<style scoped>
/*
  Os cards são fixos e empilhados, não ancorados às seções: presas ao fim da
  própria seção, as legendas sumiriam durante metade da rolagem — justo quando
  a transição entre os dois animais está acontecendo.
*/
.card {
  position: fixed;
  left: clamp(1.5rem, 6vw, 6rem);
  bottom: clamp(3rem, 10vh, 7rem);
  z-index: 3;
  max-width: 26rem;
  color: rgb(var(--v-theme-on-background));
  opacity: 0;
  transform: translateY(1.25rem);
  transition: opacity 0.5s ease, transform 0.5s ease;
  pointer-events: none;
}

.card--active {
  opacity: 1;
  transform: none;
}

.card__chapter {
  margin-bottom: 0.6rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgb(var(--v-theme-primary));
}

.card__name {
  margin: 0;
  font-size: clamp(2rem, 6vw, 3.25rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.card__scientific {
  margin: 0.35rem 0 0;
  font-size: 1rem;
  font-style: italic;
  opacity: 0.6;
}

.card__habitat {
  margin: 1.25rem 0 0;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.55;
}

.card__facts {
  margin: 0.85rem 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.6rem;
}

.card__facts li {
  position: relative;
  padding-left: 1.1rem;
  font-size: 0.98rem;
  line-height: 1.55;
  opacity: 0.82;
}

.card__facts li::before {
  content: '';
  position: absolute;
  top: 0.62em;
  left: 0;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
}

@media (max-width: 600px) {
  .card {
    right: clamp(1.5rem, 6vw, 6rem);
    bottom: 4.5rem;
  }

  .card__facts li:nth-child(n + 2) {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition-duration: 0.01ms;
  }
}
</style>
