<script setup lang="ts">
import { booksSectionUrl, clientRedirectScript, metaRefreshContent } from '~~/lib/booksShortLink'

/**
 * Short link to «Books I recommend» (/en/books, /es/libros): 200 with its own title, description and canonical,
 * then a client jump to the Profile section, with meta refresh and script; the visible link is the fallback.
 */
definePageMeta({ layout: false })

const { t } = useI18n()
const localePath = useLocalePath()
const profilePath = () => localePath('index')
const target = computed(() => booksSectionUrl(profilePath()))

usePageSeo(() => t('seo.booksTitle'), { description: () => t('seo.booksDescription') })

useHead(() => ({
  meta: [{ 'http-equiv': 'refresh', content: metaRefreshContent(target.value) }],
  script: [{ innerHTML: clientRedirectScript(target.value), tagPosition: 'head' }]
}))
</script>

<template>
  <main class="grid min-h-dvh place-items-center p-6 text-center">
    <p class="text-muted">
      {{ t('booksLink.redirecting') }}
      <a :href="target" class="font-medium text-primary underline underline-offset-4">{{ t('books.title') }}</a>
    </p>
  </main>
</template>
