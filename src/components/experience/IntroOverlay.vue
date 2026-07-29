<script setup>
import { computed } from 'vue'

const props = defineProps({
  progress: { type: Number, default: 0 },
  ready: { type: Boolean, default: false },
  failed: { type: Boolean, default: false },
})

const emit = defineEmits(['start'])

const percent = computed(() => Math.round(props.progress * 100))
</script>

<template>
  <div class="intro">
    <div class="intro__inner">
      <p class="intro__eyebrow">
        Uma jornada em 3D
      </p>

      <h1 class="intro__title">
        Animals
      </h1>

      <p class="intro__lede">
        Oito animais, quatro ambientes. Role a página e atravesse a floresta,
        o campo, o oceano e a pré-história.
      </p>

      <div class="intro__footer">
        <template v-if="failed">
          <p class="intro__error">
            Não foi possível carregar os modelos. Verifique a conexão e recarregue a página.
          </p>
        </template>

        <template v-else-if="ready">
          <v-btn
            class="intro__cta"
            color="primary"
            size="x-large"
            variant="flat"
            @click="emit('start')"
          >
            Explorar
          </v-btn>
        </template>

        <template v-else>
          <div class="intro__loader">
            <v-progress-linear
              :model-value="progress * 100"
              color="primary"
              height="4"
              rounded
            />
            <p class="intro__loader-label">
              Carregando os animais… {{ percent }}%
            </p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 2rem;
  background: rgba(var(--v-theme-background), 0.72);
  backdrop-filter: blur(18px) saturate(120%);
}

.intro__inner {
  max-width: 34rem;
  text-align: center;
  color: rgb(var(--v-theme-on-background));
}

.intro__eyebrow {
  margin-bottom: 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgb(var(--v-theme-primary));
}

.intro__title {
  margin: 0;
  font-size: clamp(3rem, 12vw, 6rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
}

.intro__lede {
  margin: 1.25rem auto 0;
  max-width: 28rem;
  font-size: 1.05rem;
  line-height: 1.6;
  opacity: 0.78;
}

.intro__footer {
  margin-top: 2.5rem;
  min-height: 4rem;
  display: grid;
  place-items: center;
}

.intro__cta {
  padding-inline: 2.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.intro__loader {
  width: min(20rem, 80vw);
}

.intro__loader-label {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.6;
}

.intro__error {
  margin: 0;
  color: rgb(var(--v-theme-error));
}
</style>
