import { Outlet, useNavigation } from 'react-router'

export function LoadingRouteBoundary() {
  const navigation = useNavigation()

  return (
    <div aria-busy={navigation.state !== 'idle'}>
      <Outlet />
      {navigation.state !== 'idle' ? <span className="sr-only" role="status">Загрузка страницы…</span> : null}
    </div>
  )
}
