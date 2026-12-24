<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { RIGHT_TOTAL, type Receipt } from './receipt'

// The same variables as the customer will see them: on paper.
defineProps<{ receipt: Receipt | null }>()
</script>

<template>
  <aside class="receipt" aria-label="The receipt, as the code sees it">
    <div class="receipt__paper">
      <p class="receipt__shop">NORTHWIND</p>
      <p class="receipt__order">home goods<br>order NW-20418, Anna</p>
      <ul class="receipt__rows">
        <template v-if="receipt">
          <li v-for="row in receipt.rows" :key="row.name" :class="{ 'receipt__row--added': row.isAdded, 'receipt__row--wrong': row.was }">
            <span>{{ row.name }}</span>
            <span class="receipt__price"><del v-if="row.was">{{ row.was }}</del> {{ row.price }}</span>
            <small v-if="row.isPointedAt">$price points here</small>
          </li>
          <li class="receipt__row--added"><span>Delivery</span><span class="receipt__price">4.50</span></li>
        </template>
        <li v-else>The cart is not loaded yet</li>
      </ul>
      <p class="receipt__total"><span>$total</span><b>{{ receipt ? receipt.total ?? '·' : '' }}</b></p>
      <p class="receipt__right" :class="{ 'receipt__right--wrong': receipt?.isWrong }">
        <FeatureIcon v-if="receipt?.isWrong" name="alert" />It should be {{ RIGHT_TOTAL }}
      </p>
    </div>
  </aside>
</template>

<style scoped>
.receipt {
  filter: drop-shadow(0 18px 30px rgba(0, 0, 0, 0.5));
}

/* Paper torn at both ends: teeth 12 px wide and 6 px high. */
.receipt__paper {
  --teeth: conic-gradient(from 135deg at 50% 0, #000 90deg, transparent 0) 50% 0 / 12px 6px repeat-x;
  --teeth-below: conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0) 50% 100% / 12px 6px repeat-x;

  padding: 26px 20px 30px;
  background: #f3f4f6;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.5;
  color: #1f2430;
  mask: var(--teeth), var(--teeth-below), linear-gradient(#000, #000) 0 50% / 100% calc(100% - 11px) no-repeat;
}

.receipt__shop {
  font-size: 17px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-align: center;
}

.receipt__order {
  margin-bottom: 16px;
  font-size: 12px;
  text-align: center;
  color: #4b5563;
}

.receipt__rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 180px;
  margin: 0;
  padding: 12px 0;
  border: dashed #9ca3af;
  border-width: 1.5px 0;
  list-style: none;
}

.receipt__rows li {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
  justify-content: space-between;
  color: #596170;
}

.receipt__rows .receipt__row--added {
  color: #111827;
}

.receipt__rows .receipt__row--wrong {
  font-weight: 500;
  color: #b4123a;
}

.receipt__price {
  font-variant-numeric: tabular-nums;
}

.receipt__price del {
  font-weight: 400;
  color: #596170;
}

.receipt__rows small {
  margin: 2px 40% 0 0;
  padding: 0 6px;
  border-radius: 4px;
  background: #1f2430;
  font-size: 11px;
  font-weight: 400;
  line-height: 16px;
  white-space: nowrap;
  color: #fff;
}

.receipt__total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  min-height: 47px;
  padding: 12px 0 2px;
}

.receipt__total b {
  font-size: 22px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.receipt__right {
  --icon-size: 15px;

  display: flex;
  gap: 6px;
  align-items: center;
  min-height: 20px;
  font-size: 12.5px;
  color: #4b5563;
}

.receipt__right--wrong {
  font-weight: 500;
  color: #b4123a;
}

@media (max-width: 1199px) {
  .receipt__paper {
    padding: 24px 14px 28px;
    font-size: 12px;
  }
}

@media (max-width: 899px) {
  .receipt__rows {
    min-height: 0;
  }
}

@media (max-width: 767px) {
  .receipt__paper {
    padding: 18px 16px 22px;
    font-size: 13px;
  }

  .receipt__order {
    display: none;
  }

  .receipt__rows {
    gap: 6px;
    margin-top: 10px;
    padding: 10px 0;
  }
}
</style>
