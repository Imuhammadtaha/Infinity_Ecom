import Orders from "./pages/Admin/Orders";
import Coupons from "./pages/Admin/Coupons";
import Account from "./pages/Admin/Account";
import { Route, Routes } from "react-router-dom";
import Product from "./pages/Admin/Product";
import Rating from "./pages/Admin/Rating";
import Inventory from "./pages/Admin/Inventory";
import ProductDetails from "./pages/ProductDetails";
import SalePage from "./pages/SalePage";
import CategoryPage from "./pages/CategoryPage";
import CategoryProducts from "./pages/CategoryProducts";
import WishlistPage from "./pages/WishlistPage";

function App() {
  return (
    <>
      <Routes>
        <Route path="/category" element={<CategoryPage />} />
        <Route path="/sale" element={<SalePage />} />
        <Route path="/product-detail" element={<ProductDetails />} />
        <Route path="/products/category" element={<CategoryProducts />} />
        <Route path="/order" element={<Orders />} />
        <Route path="/coupon" element={<Coupons />} />
        <Route path="/admin/account" element={<Account />} />
        <Route path="/product" element={<Product />} />
        <Route path="/rating" element={<Rating />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/" element={<WishlistPage />} />
      </Routes>
    </>
  );
}

export default App;
