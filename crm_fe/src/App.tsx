import { Toaster } from 'react-hot-toast';
import { AppRouter } from './app/router';

export default function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <AppRouter />
    </>
  );
}
