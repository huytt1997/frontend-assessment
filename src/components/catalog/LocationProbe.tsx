import { useLocation } from 'react-router'

// Shows the current ?search so tests can assert the URL without a browser.
export function LocationProbe() {
  return <p data-testid="location-search">{useLocation().search}</p>
}
