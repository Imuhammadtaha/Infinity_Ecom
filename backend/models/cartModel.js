const cart_schema = {
  userId: "string",
  items: [
    {
      product: "string",
      quantity: "number",
    },
  ],
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

export default cart_schema;
