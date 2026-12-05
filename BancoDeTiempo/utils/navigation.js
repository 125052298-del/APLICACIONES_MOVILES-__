export function goBackOrReplace(router, fallbackRoute) {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace(fallbackRoute);
}
