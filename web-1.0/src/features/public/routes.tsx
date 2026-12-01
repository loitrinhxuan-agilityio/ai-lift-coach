import { Route } from 'react-router'
import { AuthPage } from './AuthPage'
import { ConnectorPage } from './ConnectorPage'
import { ConsentPage } from './ConsentPage'
import { ContactPage } from './ContactPage'
import { DocsPage } from './docs/DocsPage'
import { LandingPage } from './landing/LandingPage'
import { LegalPage } from './LegalPage'

/** The public pages: their own layout, outside the app's navigation. */
export const publicRoutes = (
  <>
    <Route index element={<LandingPage />} />
    {/* Keyed, so one form never inherits what was typed into the other. */}
    <Route path="signin" element={<AuthPage key="signin" mode="signin" />} />
    <Route path="signup" element={<AuthPage key="signup" mode="signup" />} />
    <Route path="privacy" element={<LegalPage key="privacy" doc="privacy" />} />
    <Route path="terms" element={<LegalPage key="terms" doc="terms" />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="docs/*" element={<DocsPage />} />
    <Route path="connector" element={<ConnectorPage />} />
    <Route path="consent" element={<ConsentPage />} />
  </>
)
