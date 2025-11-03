import express from "express";
import adminRoutes from "./routes/adminRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishListRoutes from "./routes/wishListRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import marketOwnerRoutes from "./routes/marketOwnerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import navbarRoutes from "./routes/navbarRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send({ success: true, message: "Hello Taha" });
});

app.use("/api/admin", adminRoutes); //*done

app.use("/api/product", productRoutes); //*done

app.use("/api/cart", cartRoutes); //*done
app.use("/api/wishList", wishListRoutes); //*done

app.use("/api/category", categoryRoutes); //*done
app.use("/api/contact", contactRoutes); //*done
app.use("/api/review", reviewRoutes); //*done

app.use("/api/user", userRoutes); //*done

app.use("/api/owner", marketOwnerRoutes); //*done

app.use("/api/inventory", inventoryRoutes); //*done

app.use("/api/order", orderRoutes); //*done
app.use("/api/banner", bannerRoutes); //*done
app.use("/api/navbar", navbarRoutes); //*done
app.use("/api/coupon", couponRoutes);

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`App is listening on ${PORT}`);
});
