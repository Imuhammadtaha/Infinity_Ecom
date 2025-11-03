const product_schema = {
  name: "string",
  slug: "string",
  price: "number",
  size: ["string"],
  material: "string", //new field
  isComingSoon: "boolean", //new field
  discount: "number", //new field
  isOnSale: "boolean", //new field
  isFlammable: "boolean", //new field
  isRegistered: "boolean", //new field
  shipping: "string", //new field
  metaDesc: "string",
  category: "string",
  colorAvailable: "string",
  benefits: "string",
  productDetails: "string",
  review: "string",
  productImageURLs: "string",
  launchDate: "timestamp",
  editDate: "timestamp",
};

export default product_schema;
