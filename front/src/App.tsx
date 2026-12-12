import { Outlet } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { Toaster } from './components/ui/toast'

function App() {
  return (
    <Toaster>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </Toaster>
  )
}

export default App
