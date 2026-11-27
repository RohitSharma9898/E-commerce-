import { BrowserRouter, Route, Routes } from 'react-router'
import { SiteLayout } from './components/layout/SiteLayout'
import { CollectionPreviewPage } from './features/catalog/CollectionPreviewPage'
import { ComponentShowcase } from './features/design-system/ComponentShowcase'
import { HomePage } from './features/home/HomePage'
import { AboutPage } from './features/info/AboutPage'
import { ContactPage } from './features/info/ContactPage'
import { NotFoundPage } from './features/info/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="design-system" element={<ComponentShowcase />} />
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="collections" element={<CollectionPreviewPage />} />
          <Route path="collections/:categorySlug" element={<CollectionPreviewPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
