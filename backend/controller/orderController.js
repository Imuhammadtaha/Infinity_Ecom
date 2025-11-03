import admin from "firebase-admin";

const firestore = admin.firestore();

// Create a new order
export const createOrder = async (req, res) => {
  try {
    const { cid, products, payment } = req.body;
    const uid = req.user.uid;

    // Input validation
    if (!uid) {
      return res
        .status(400)
        .send({ success: false, message: "User ID is required" });
    }
    if (!cid) {
      return res
        .status(400)
        .send({ success: false, message: "Category ID is required" });
    }
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res
        .status(400)
        .send({ success: false, message: "Products are required" });
    }

    // Get user from Firestore
    const userRef = firestore.collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res
        .status(404)
        .send({ success: false, message: "User not found" });
    }

    // Check if all products exist in inventory and update stock
    for (let productOrder of products) {
      const { product, quantity } = productOrder;

      const inventoryRef = firestore
        .collection("Inventory")
        .where("product", "==", product);

      const inventorySnapshot = await inventoryRef.get();

      if (inventorySnapshot.empty) {
        return res.status(404).send({
          success: false,
          message: `Product with ID ${product} not found in inventory`,
        });
      }

      // Assuming only one matching product in inventory
      const productData = inventorySnapshot.docs[0].data();

      if (productData.quantity < quantity) {
        return res.status(400).send({
          success: false,
          message: `Insufficient quantity for product with ID ${product}`,
        });
      }

      // Calculate new quantity and status
      const newQuantity = productData.quantity - quantity;
      const updatedData = {
        quantity: newQuantity,
      };

      if (newQuantity === 0) {
        updatedData.status = "out of stock";
      } else if (productData.status) {
        updatedData.status = productData.status;
      }

      // Update inventory quantity and status, ignoring undefined values
      await inventorySnapshot.docs[0].ref.update(updatedData);
    }

    // Add new order to Firestore with an auto-generated document ID
    const orderRef = firestore.collection("orders").doc(); // Auto-generate document ID
    const newOrder = {
      buyer: uid,
      category: cid,
      products,
      payment,
      status: "Not Processed",
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      cancellationReason: null,
    };

    await orderRef.set(newOrder);

    res.status(201).send({
      success: true,
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error(`Error: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error in placing order",
      error: error.message,
    });
  }
};

// Get all orders for a user
export const getOrders = async (req, res) => {
  try {
    const userId = req.user.uid;

    const ordersSnapshot = await firestore
      .collection("orders")
      .where("buyer", "==", userId)
      .orderBy("createdAt", "desc")
      .get();

    if (ordersSnapshot.empty) {
      return res.status(404).send({
        success: false,
        message: "No orders found for this user",
      });
    }

    let orders = [];

    for (let doc of ordersSnapshot.docs) {
      let orderData = doc.data();

      let products = [];
      for (let productOrder of orderData.products) {
        const productRef = await firestore
          .collection("products")
          .doc(productOrder.product)
          .get();
        const productData = productRef.data();

        if (productData) {
          products.push({
            product: {
              name: productData.name,
              price: productData.price,
              productImageURLs: productData.productImageURLs,
            },
            quantity: productOrder.quantity,
            price: productOrder.price,
          });
        }
      }

      const buyerRef = await firestore
        .collection("users")
        .doc(orderData.buyer)
        .get();
      const buyerData = buyerRef.data();

      let categories = [];
      for (let categoryId of orderData.category) {
        const categoryRef = await firestore
          .collection("categories")
          .doc(categoryId)
          .get();
        const categoryData = categoryRef.data();
        if (categoryData) {
          categories.push({ name: categoryData.name });
        }
      }

      orders.push({
        ...orderData,
        products,
        buyer: { name: buyerData.name, email: buyerData.email },
        category: categories,
        status: orderData.status,
        cancellationReason: orderData.cancellationReason || null,
      });
    }

    res.status(200).send({
      success: true,
      message: "User Orders",
      total: orders.length,
      orders,
    });
  } catch (error) {
    console.log(`Error: ${error}`);
    return res.status(500).send({
      success: false,
      message: "Error In Getting Orders",
      error,
    });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const ordersSnapshot = await firestore
      .collection("orders")
      .orderBy("createdAt", "desc")
      .get();

    if (ordersSnapshot.empty) {
      return res.status(404).send({
        success: false,
        message: "No orders found",
      });
    }

    let orders = [];

    for (let doc of ordersSnapshot.docs) {
      let orderData = doc.data();

      // Initialize an array for products
      let products = [];
      for (let productOrder of orderData.products) {
        // Fetch the product data from Firestore
        const productRef = await firestore
          .collection("products")
          .doc(productOrder.product)
          .get();
        const productData = productRef.exists ? productRef.data() : null;

        if (productData) {
          products.push({
            product: {
              name: productData.name || "Unnamed Product", // Fallback to avoid errors
              price: productData.price || 0,
              productImageURLs: productData.productImageURLs || [],
            },
            quantity: productOrder.quantity || 1, // Ensure a default quantity
            price: productOrder.price || 0, // Ensure a default price
          });
        } else {
          console.warn(`Product with ID ${productOrder.product} not found.`);
        }
      }

      // Fetch the buyer data from Firestore
      const buyerRef = await firestore
        .collection("users")
        .doc(orderData.buyer)
        .get();
      const buyerData = buyerRef.exists ? buyerRef.data() : null;

      if (!buyerData) {
        console.warn(`Buyer with ID ${orderData.buyer} not found.`);
      }

      // Initialize an array for categories
      let categories = [];
      for (let categoryId of orderData.category || []) {
        const categoryRef = await firestore
          .collection("categories")
          .doc(categoryId)
          .get();
        const categoryData = categoryRef.exists ? categoryRef.data() : null;

        if (categoryData) {
          categories.push({ name: categoryData.name || "Unnamed Category" });
        } else {
          console.warn(`Category with ID ${categoryId} not found.`);
        }
      }

      // Push the order details into the orders array
      orders.push({
        ...orderData,
        products,
        buyer: buyerData
          ? {
              name: buyerData.name || "Unknown Buyer",
              email: buyerData.email || "No Email",
            }
          : { name: "Unknown Buyer", email: "No Email" },
        category: categories,
        status: orderData.status || "No Status",
        cancellationReason: orderData.cancellationReason || null,
      });
    }

    return res.status(200).send({
      success: true,
      message: "All Orders",
      total: orders.length,
      orders,
    });
  } catch (error) {
    console.error(`Error fetching admin orders: ${error.message || error}`);
    return res.status(500).send({
      success: false,
      message: "Error In Getting Orders",
      error: error.message || error,
    });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate input
    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Order ID is required",
      });
    }
    if (!status) {
      return res.status(400).send({
        success: false,
        message: "New status is required",
      });
    }
    if (
      ![
        "Not Processed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ].includes(status)
    ) {
      return res.status(400).send({
        success: false,
        message: "Invalid status value",
      });
    }

    // Check if the order exists in Firestore
    const orderRef = firestore.collection("orders").doc(id);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Order not found",
      });
    }

    // Update order status
    await orderRef.update({
      status: status,
    });

    const updatedOrder = await orderRef.get();

    res.status(200).send({
      success: true,
      message: "Order status updated successfully",
      order: updatedOrder.data(),
    });
  } catch (error) {
    console.log(`Error: ${error}`);
    return res.status(500).send({
      success: false,
      message: "Error in changing order status",
      error,
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { cancellationReason } = req.body;

    if (!cancellationReason) {
      return res.status(400).send({
        success: false,
        message: "Cancellation reason is required",
      });
    }

    // Check if the order exists in Firestore
    const orderRef = firestore.collection("orders").doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Order not found",
      });
    }

    await orderRef.update({
      status: "Cancelled",
      cancellationReason,
      lastUpdated: new Date(),
    });
    res.status(200).send({
      success: true,
      message: "Order cancelled successfully",
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    res.status(500).send({
      success: false,
      message: "Error cancelling order",
      error: error.message,
    });
  }
};

export const brainTreeTokenController = async (req, res) => {
  try {
    gateway.clientToken.generate({}, function (err, response) {
      if (err) {
        res.status(500).send(err);
      } else {
        res.send(response);
      }
    });
  } catch (error) {
    console.log(error);
  }
};

export const brainTreePaymentController = async (req, res) => {
  try {
    const { cart, nonce, categoryIds } = req.body;

    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ error: "Cart cannot be empty" });
    }

    if (!categoryIds || !Array.isArray(categoryIds)) {
      return res.status(400).json({
        error: "Category IDs must be provided for each product in the cart",
      });
    }

    console.log("Received nonce:", nonce);
    console.log("Cart:", cart);
    console.log("Category IDs:", categoryIds);

    // Calculate total amount
    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    console.log("Total amount:", total);

    // Process payment through Braintree
    const newTransaction = await gateway.transaction.sale({
      amount: total.toFixed(2), // Ensure amount is formatted correctly
      paymentMethodNonce: nonce,
      options: { submitForSettlement: true },
    });

    if (newTransaction.success) {
      // Return only payment details as required
      const paymentDetails = {
        transactionId: newTransaction.transaction.id,
        amount: total,
        currency: newTransaction.transaction.currencyIsoCode,
        status: newTransaction.transaction.status,
      };

      res.status(201).json({ success: true, payment: paymentDetails });
    } else {
      console.error(`Transaction Error: ${newTransaction.message}`);
      res.status(500).json({ error: "Payment processing failed" });
    }
  } catch (error) {
    console.error("Payment processing failed:", error);
    res.status(500).json({ error: "Payment processing failed" });
  }
};
