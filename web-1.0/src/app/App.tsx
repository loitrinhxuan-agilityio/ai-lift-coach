import { BrowserRouter } from 'react-router'
import { ServiceProvider } from '../data/context'
import { createMemoryService } from '../data/memory'
import { AppRoutes } from './routes'

const service = createMemoryService()

export default function App() {
  return (
    <ServiceProvider service={service}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ServiceProvider>
  )
}
