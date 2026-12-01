import { Redirect } from 'expo-router';

// Quotes is the home tab, as in MT5.
export default function Index() {
  return <Redirect href="/quotes" />;
}
