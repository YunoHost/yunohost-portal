import {
  useIsLoggedIn,
  useRedirectUrl,
  useQueryMsg,
  useSettings,
  useUser,
} from '@/composables/states'

export default defineNuxtRouteMiddleware(async (to) => {
  const isLoggedIn = useIsLoggedIn()
  const settings = await useSettings()

  const redirectUrl = useRedirectUrl()
  if (to.query.r) {
    redirectUrl.value = to.query.r as string
    if (to.name !== 'login') {
      return navigateTo({ path: '/login', query: { r: to.query.r } })
    }
  } else {
    redirectUrl.value = null
  }

  const queryMsg = useQueryMsg()
  if (to.query.msg) {
    queryMsg.value = to.query.msg as string
  } else {
    queryMsg.value = null
  }

  if (to.name === 'login') {
    if (to.query.r) {
      // The isLoggedIn flag can be stale: /me is the only proof of a live session
      const user = await useUser()
      if (user.value) {
        return navigateTo(atob(to.query.r as string), { external: true })
      }
    } else if (isLoggedIn.value) {
      return navigateTo('/')
    }
  } else if (!isLoggedIn.value && !(to.meta.public && settings.value.public)) {
    return navigateTo('/login')
  }
})
