import Orders from "./pages/Admin/Orders";
import Coupons from "./pages/Admin/Coupons";
import Account from "./pages/Admin/Account";
import { Route, Routes } from "react-router-dom";
function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Orders />} />
        <Route path="/coupon" element={<Coupons />} />
        <Route path="/admin/account" element={<Account />} />
      </Routes>
    </>
  );
}

export default App;
