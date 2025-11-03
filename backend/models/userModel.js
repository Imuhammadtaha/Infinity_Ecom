const user_schema = {
  name: "string",
  email: "string",
  password: "string",
  phone: "string",
  address: "string",
  profilePicURL: "string",
  googleId: "string",
  role: "user",
  orderHistory: [
    {
      orderId: "string",
      date: "timestamp",
      amount: "number",
    },
  ],
  purchaseHistory: [
    {
      product: "string",
      quantity: "number",
      purchasedAt: "timestamp",
    },
  ],

  dateJoined: "timestamp",
};

export default user_schema;
