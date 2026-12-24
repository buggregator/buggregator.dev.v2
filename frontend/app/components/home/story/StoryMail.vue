<template>
  <!-- Step 5: the caught mail. The button in it is the danger, so it has a ring. -->
  <div class="story-app">
    <div class="story-app__head"><b>Your payment did not go through</b><span class="home-tag">HTML</span></div>
    <p class="story-app__file">orders@northwind.example → anna@example.com</p>
    <div class="story-mail">
      <b>Northwind</b>
      <p class="story-mail__title">Your payment did not go through</p>
      <p>Hi Anna, your payment of <b>84.50 EUR</b> for order NW-20418 did not go through. You have not been charged.</p>
      <span class="story-mail__button">Pay again</span>
    </div>
  </div>
</template>

<style scoped>
.story-mail {
  max-width: 460px;
  margin: 16px auto 0;
  padding: 22px 24px;
  border-radius: 8px;
  font-size: 15px;
  line-height: 1.5;
  color: #374151;
  background: #fff;
}

.story-mail b,
.story-mail .story-mail__title {
  color: #111827;
}

.story-mail__title {
  margin: 12px 0 6px;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
}

.story-mail__button {
  display: inline-block;
  margin: 18px 0 4px;
  padding: 10px 18px;
  border-radius: 6px;
  font-weight: 600;
  color: #fff;
  background: #111827;
  outline: 3px solid var(--err);
  outline-offset: 4px;
}
</style>
