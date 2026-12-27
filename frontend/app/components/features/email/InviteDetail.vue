<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { EMAIL_ICONS } from '~/components/features/email/email-icons'
import { DELIVERY_INVITE } from '~/data/email-demo'

// The event opened, as a click in a calendar does: the drawing of the app
// (frontend, calendar-detail.vue). Its colours come from InviteCalendar.
const { title, when, where, organizer, guests, note } = DELIVERY_INVITE
</script>

<template>
  <div class="invite-detail">
    <h4>{{ title }}</h4>
    <dl>
      <div>
        <dt><FeatureIcon :svg="EMAIL_ICONS.clock" /><span class="sr-only">When</span></dt>
        <dd>{{ when }}</dd>
      </div>
      <div>
        <dt><FeatureIcon :svg="EMAIL_ICONS.place" /><span class="sr-only">Where</span></dt>
        <dd>{{ where }}</dd>
      </div>
      <div>
        <dt><FeatureIcon :svg="EMAIL_ICONS.user" /><span class="sr-only">Organizer</span></dt>
        <dd>{{ organizer.name }}<small>{{ organizer.email }}</small></dd>
      </div>
      <div>
        <dt><FeatureIcon :svg="EMAIL_ICONS.mail" /><span class="sr-only">Guests</span></dt>
        <dd>
          <span v-for="guest in guests" :key="guest.name" class="invite-detail__guest">
            {{ guest.name }}
            <span v-if="guest.hasAccepted" class="invite-detail__yes"><FeatureIcon name="check" />Accepted</span>
            <span v-else class="invite-detail__open">No answer</span>
          </span>
        </dd>
      </div>
      <div>
        <dt><FeatureIcon :svg="EMAIL_ICONS.note" /><span class="sr-only">Note</span></dt>
        <dd>{{ note }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.invite-detail {
  --icon-size: 14px;

  padding: 14px 16px;
}

.invite-detail h4 {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  font-size: 16.5px;
  font-weight: 650;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.invite-detail h4::before {
  width: 11px;
  height: 11px;
  margin-top: 6px;
  border-radius: 3px;
  background: var(--c-ev);
  content: "";
}

.invite-detail dl {
  display: grid;
  gap: 7px;
  margin: 9px 0 0;
}

.invite-detail dl > div {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
}

.invite-detail dt {
  padding-top: 2px;
  line-height: 0;
  color: var(--c-2);
}

.invite-detail dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.invite-detail small {
  display: block;
  font-size: 12px;
  color: var(--c-2);
}

.invite-detail__guest {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.invite-detail__guest + .invite-detail__guest {
  margin-top: 3px;
}

.invite-detail__yes {
  --icon-size: 12px;

  display: inline-flex;
  gap: 4px;
  align-items: center;
  color: var(--c-ok);
}

.invite-detail__open {
  color: var(--c-2);
}
</style>
