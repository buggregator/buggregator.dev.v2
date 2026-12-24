<script setup lang="ts">
import type { AnnaStep } from './queue-run'

// What Anna sees: a picture of the shop's page, nothing in it can be pressed.
const props = defineProps<{ step: AnnaStep, seconds: number }>()

const CODE = [...'482913']
const isIn = computed(() => props.step === 'in')
</script>

<template>
  <div class="sign-in" role="group" aria-label="What Anna sees">
    <div class="sign-in__card">
      <template v-if="step === 'form'">
        <p class="sign-in__title">Sign in to Northwind</p>
        <p>We send you a code by mail.</p>
        <div class="sign-in__field">anna@example.com</div>
        <div class="sign-in__button">Send me a code</div>
      </template>
      <template v-else>
        <p class="sign-in__title">{{ isIn ? 'Hello, Anna' : 'Check your mail' }}</p>
        <p>{{ isIn ? 'Your code was right.' : 'The code goes to anna@example.com' }}</p>
        <div class="sign-in__code"><i v-for="(digit, i) in CODE" :key="i">{{ isIn ? digit : '' }}</i></div>
        <p class="sign-in__time" :class="{ 'sign-in__time--in': isIn }">
          <b>{{ seconds.toFixed(1) }} s</b><span>{{ isIn ? 'from the click to the code' : 'and no mail yet' }}</span>
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sign-in {
  display: flex;
  align-items: center;
  padding: 20px 18px;
  background: #d9dee6;
}

.sign-in__card {
  width: 100%;
  min-height: 292px;
  padding: 22px 18px 20px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(20, 30, 50, 0.18);
  color: #1b2130;
}

.sign-in__card p {
  margin-top: 4px;
  font-size: 14px;
  line-height: 1.45;
  color: #4a5365;
}

.sign-in__card .sign-in__title {
  margin: 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: #1b2130;
}

.sign-in__field {
  margin-top: 22px;
  padding: 9px 12px;
  border: 1px solid #8a93a5;
  border-radius: 8px;
  font-size: 15px;
}

.sign-in__button {
  margin-top: 10px;
  padding: 10px;
  border-radius: 8px;
  background: #1b2130;
  font-size: 14.5px;
  font-weight: 500;
  text-align: center;
  color: #fff;
}

.sign-in__code {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
  margin-top: 22px;
}

.sign-in__code i {
  height: 44px;
  border: 1px solid #8a93a5;
  border-radius: 7px;
  font: 500 20px/42px "JetBrains Mono", monospace;
  text-align: center;
}

.sign-in__card .sign-in__time {
  margin-top: 20px;
}

.sign-in__time b {
  display: block;
  font-size: 38px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: #a03a00;
}

.sign-in__time--in b {
  color: #1b2130;
}

@media (max-width: 767px) {
  .sign-in {
    padding: 12px 14px;
  }

  .sign-in__card {
    min-height: 206px;
    padding: 14px 16px;
  }

  .sign-in__code,
  .sign-in__field {
    margin-top: 12px;
  }

  .sign-in__card .sign-in__time {
    display: flex;
    gap: 10px;
    align-items: baseline;
    margin-top: 10px;
  }

  .sign-in__time b {
    font-size: 30px;
  }
}
</style>
