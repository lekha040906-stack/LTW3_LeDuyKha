import { CartProvider } from './context/CartContext';
import AppRoutes from './routes/AppRoutes';
import './App.css';

export default function App() {
  return (
    <CartProvider>
      <AppRoutes />
    </CartProvider>
  );
}
