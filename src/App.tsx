import { FrustrationProvider, useFrustration } from '@/context/FrustrationContext';
import { LoginPage } from '@/pages/LoginPage';
import { StorefrontPage } from '@/pages/StorefrontPage';

function ScamazonGate() {
  const { isAuthenticated } = useFrustration();
  return isAuthenticated ? <StorefrontPage /> : <LoginPage />;
}

export function App() {
  return (
    <FrustrationProvider>
      <ScamazonGate />
    </FrustrationProvider>
  );
}

export default App;
