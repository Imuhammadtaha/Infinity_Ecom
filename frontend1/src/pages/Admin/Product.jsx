import { useEffect, useState } from "react";
import { Button, Input, Modal, Spin, Table, Checkbox } from "antd";
import { HiPencilAlt } from "react-icons/hi";
import { MdDelete } from "react-icons/md";
import { IoIosAddCircleOutline } from "react-icons/io";
import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar";
import toast from "react-hot-toast";
import moment from "moment";

const Product = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModalVisible1, setIsModalVisible1] = useState(false);
  const [isModalVisible2, setIsModalVisible2] = useState(false);

  const [currentProductId, setCurrentProductId] = useState(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productImage, setProductImage] = useState([]);
  const [productDetails, setProductDetails] = useState("");

  // Optional fields
  const [size, setSize] = useState([]);
  const [material, setMaterial] = useState("");
  const [isComingSoon, setIsComingSoon] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [isOnSale, setIsOnSale] = useState(false);
  const [isFlammable, setIsFlammable] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [shipping, setShipping] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [colorAvailable, setColorAvailable] = useState([]);
  const [benefits, setBenefits] = useState("");
  const [review, setReview] = useState("");
  const [launchDate, setLaunchDate] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/product/getAllProducts`
      );
      const data = await response.json();
      if (data.success) {
        setLoading(false);
        setProducts(data.products); // Change this line
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showEditModal = (product) => {
    setCurrentProductId(product.id);
    setProductName(product.name);
    setProductPrice(product.price);
    setProductCategory(product.category);
    setProductImage(product.image);
    setProductDetails(product.productDetails);

    // Set optional fields
    setSize(product.size.join(", "));
    setMaterial(product.material);
    setIsComingSoon(product.isComingSoon);
    setDiscount(product.discount);
    setIsOnSale(product.isOnSale);
    setIsFlammable(product.isFlammable);
    setIsRegistered(product.isRegistered);
    setShipping(product.shipping);
    setMetaDesc(product.metaDesc);
    setColorAvailable(product.colorAvailable.join(", "));
    setBenefits(product.benefits);
    setReview(product.review);
    setLaunchDate(moment(product.launchDate).toDate());

    setIsModalVisible(true);
  };

  const showDeleteModal = (productId) => {
    setCurrentProductId(productId);
    setIsModalVisible1(true);
  };

  const showCreateModal = () => {
    setCurrentProductId(null);
    setProductName("");
    setProductPrice("");
    setProductCategory("");
    setProductImage("");
    setProductDetails("");

    // Reset optional fields
    setSize("");
    setMaterial("");
    setIsComingSoon(false);
    setDiscount(0);
    setIsOnSale(false);
    setIsFlammable(false);
    setIsRegistered(false);
    setShipping("");
    setMetaDesc("");
    setColorAvailable("");
    setBenefits("");
    setReview("");
    setLaunchDate(null);

    setIsModalVisible2(true);
  };

  const updateProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const processedSize =
        typeof size === "string" && size.trim() !== "" ? size.split(",") : [];
      const processedColors =
        typeof colorAvailable === "string" && colorAvailable.trim() !== ""
          ? colorAvailable.split(",")
          : [];

      const response = await fetch(
        `http://localhost:5000/api/product/updateProduct/${currentProductId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzIwNDgwOCwiZXhwIjoxNzI3ODA5NjA4fQ.sNSMRROKOtm92cfXV_lkysuY961q-A2x7sIrfyAUTFo",
          },
          body: JSON.stringify({
            name: productName,
            price: productPrice,
            category: productCategory,
            image: productImage,
            productDetails,
            size: processedSize,
            material,
            isComingSoon,
            discount,
            isOnSale,
            isFlammable,
            isRegistered,
            shipping,
            metaDesc,
            colorAvailable: processedColors,
            benefits,
            review,
            launchDate: moment(launchDate).toDate(),
          }),
        }
      );

      if (response.ok) {
        setLoading(false);
        toast.success("Product updated successfully");
        fetchProducts();
        setIsModalVisible(false);
      } else {
        toast.error("Failed to update product");
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/product/deleteProduct/${currentProductId}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzIwNDgwOCwiZXhwIjoxNzI3ODA5NjA4fQ.sNSMRROKOtm92cfXV_lkysuY961q-A2x7sIrfyAUTFo",
          },
        }
      );
      if (response.ok) {
        setLoading(false);
        toast.success("Product deleted successfully");
        fetchProducts();
        setIsModalVisible1(false); // Close modal after successful deletion
      } else {
        setLoading(false);
        toast.error("Error occurred while deleting");
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error("Error occurred while deleting");
    }
  };

  const handleCreateProduct = async () => {
    try {
      setLoading(true);
      const formData = new FormData();

      // Log to check the input values
      console.log("Size before appending:", size);
      console.log("ColorAvailable before appending:", colorAvailable);
      console.log("Comming soon before appending:", isComingSoon);

      formData.append("name", productName);
      formData.append("price", productPrice);
      formData.append("category", productCategory);
      formData.append("productDetails", productDetails);
      formData.append("material", material);

      // Append booleans as strings
      formData.append("isComingSoon", isComingSoon ? true : false);
      formData.append("isOnSale", isOnSale ? true : false);
      formData.append("isFlammable", isFlammable ? true : false);
      formData.append("isRegistered", isRegistered ? true : false);

      formData.append("discount", discount);
      formData.append("shipping", shipping);
      formData.append("metaDesc", metaDesc);
      formData.append("size", size);
      formData.append("colorAvailable", colorAvailable);

      formData.append("benefits", benefits);
      formData.append("review", review);
      formData.append(
        "launchDate",
        launchDate ? moment(launchDate).toDate() : new Date()
      );

      if (productImage && productImage.length > 0) {
        Array.from(productImage).forEach((file) => {
          formData.append("images", file); // Append each file from the FileList
        });
      }

      // Debugging: log the content of FormData
      for (let pair of formData.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }

      const response = await fetch(
        `http://localhost:5000/api/product/createProduct`,
        {
          method: "POST",
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
          body: formData,
        }
      );

      if (response.ok) {
        setLoading(false);
        toast.success("Product created successfully");
        fetchProducts();
        setIsModalVisible2(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error("Error occurred while creating product");
    }
  };

  const columns = [
    {
      title: "Image",
      dataIndex: "productImageURLs", 
      key: "image",
      render: (productImageURLs) => (
        <div>
          {productImageURLs.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`Product Image ${index + 1}`}
              style={{ width: 50, height: 50, marginRight: 4 }}
            />
          ))}
        </div>
      ),
    },
    {
      title: "Product Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "Actions",
      key: "actions",
      render: (text, record) => (
        <span>
          <Button
            onClick={() => showEditModal(record)}
            icon={<HiPencilAlt />}
          />
          <Button
            onClick={() => showDeleteModal(record.id)}
            icon={<MdDelete />}
            style={{ marginLeft: 8 }}
          />
        </span>
      ),
    },
  ];

  return (
    <Layout>
      <div className="w-full flex">
        <SideBar />
        {loading ? (
          <div className="container flex justify-center items-center min-h-screen">
            <Spin size="large" />
          </div>
        ) : (
          <div className="w-full p-10">
            <div className="flex items-center justify-between text-center bg-gray-100 p-4 rounded mb-4">
              <h1 className="text-2xl font-bold">Products</h1>
              <Button
                type="primary"
                icon={<IoIosAddCircleOutline />}
                onClick={showCreateModal}
              >
                Add Product
              </Button>
            </div>
            <Table
              dataSource={products}
              columns={columns}
              pagination={{ pageSize: 10 }}
            />

            {/* EDIT PRODUCT MODAL */}
            <Modal
              title="Edit Product"
              open={isModalVisible}
              onCancel={() => setIsModalVisible(false)}
              footer={[
                <Button key="back" onClick={() => setIsModalVisible(false)}>
                  Cancel
                </Button>,
                <Button key="submit" type="primary" onClick={updateProduct}>
                  Save
                </Button>,
              ]}
              centered
            >
              <Input
                placeholder="Product Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              <Input
                placeholder="Price"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
              />
              <Input
                placeholder="Category"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
              />
              <Input
                placeholder="Image URL"
                value={productImage}
                onChange={(e) => setProductImage(e.target.value)}
              />
              <Input.TextArea
                placeholder="Product Details"
                value={productDetails}
                onChange={(e) => setProductDetails(e.target.value)}
              />

              {/* Optional fields */}
              <Input
                placeholder="Size (comma-separated)"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
              <Input
                placeholder="Material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
              />
              <Checkbox
                checked={isComingSoon}
                onChange={(e) => setIsComingSoon(e.target.checked)}
              >
                Coming Soon
              </Checkbox>
              <Input
                placeholder="Discount"
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
              <Checkbox
                checked={isOnSale}
                onChange={(e) => setIsOnSale(e.target.checked)}
              >
                On Sale
              </Checkbox>
              <Checkbox
                checked={isFlammable}
                onChange={(e) => setIsFlammable(e.target.checked)}
              >
                Flammable
              </Checkbox>
              <Checkbox
                checked={isRegistered}
                onChange={(e) => setIsRegistered(e.target.checked)}
              >
                Registered
              </Checkbox>
              <Input
                placeholder="Shipping"
                value={shipping}
                onChange={(e) => setShipping(e.target.value)}
              />
              <Input
                placeholder="Meta Description"
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
              />
              <Input
                placeholder="Available Colors (comma-separated)"
                value={colorAvailable}
                onChange={(e) => setColorAvailable(e.target.value)}
              />
              <Input
                placeholder="Benefits"
                value={benefits}
                onChange={(e) => setBenefits(e.target.value)}
              />
              <Input
                placeholder="Review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
              <Input
                placeholder="Launch Date"
                type="date"
                value={
                  launchDate ? moment(launchDate).format("YYYY-MM-DD") : ""
                }
                onChange={(e) => setLaunchDate(e.target.value)}
              />
            </Modal>

            {/* DELETE PRODUCT MODAL */}
            <Modal
              title="Delete Product"
              open={isModalVisible1}
              onCancel={() => setIsModalVisible1(false)}
              footer={[
                <Button key="back" onClick={() => setIsModalVisible1(false)}>
                  Cancel
                </Button>,
                <Button
                  key="submit"
                  type="primary"
                  danger
                  onClick={handleDelete}
                >
                  Delete
                </Button>,
              ]}
              centered
            >
              <p>Are you sure you want to delete this product?</p>
            </Modal>

            {/* CREATE PRODUCT MODAL */}
            <Modal
              title="Create Product"
              open={isModalVisible2}
              onCancel={() => setIsModalVisible2(false)}
              footer={[
                <Button key="back" onClick={() => setIsModalVisible2(false)}>
                  Close
                </Button>,
                <Button
                  key="submit"
                  type="primary"
                  onClick={handleCreateProduct}
                >
                  Create
                </Button>,
              ]}
              centered
            >
              <Input
                placeholder="Product Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              <Input
                placeholder="Price"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
              />
              <Input
                placeholder="Category"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
              />
              <Input
                placeholder="Image"
                type="file"
                multiple
                onChange={(e) => setProductImage(e.target.files)}
              />

              <Input.TextArea
                placeholder="Product Details"
                value={productDetails}
                onChange={(e) => setProductDetails(e.target.value)}
              />

              {/* Optional fields */}
              <Input
                placeholder="Size (comma-separated)"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
              <Input
                placeholder="Material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
              />
              <Checkbox
                checked={isComingSoon}
                onChange={(e) => setIsComingSoon(e.target.checked)}
              >
                Coming Soon
              </Checkbox>
              <Input
                placeholder="Discount"
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
              <Checkbox
                checked={isOnSale}
                onChange={(e) => setIsOnSale(e.target.checked)}
              >
                On Sale
              </Checkbox>
              <Checkbox
                checked={isFlammable}
                onChange={(e) => setIsFlammable(e.target.checked)}
              >
                Flammable
              </Checkbox>
              <Checkbox
                checked={isRegistered}
                onChange={(e) => setIsRegistered(e.target.checked)}
              >
                Registered
              </Checkbox>
              <Input
                placeholder="Shipping"
                value={shipping}
                onChange={(e) => setShipping(e.target.value)}
              />
              <Input
                placeholder="Meta Description"
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
              />
              <Input
                placeholder="Available Colors (comma-separated)"
                value={colorAvailable}
                onChange={(e) => setColorAvailable(e.target.value)}
              />
              <Input
                placeholder="Benefits"
                value={benefits}
                onChange={(e) => setBenefits(e.target.value)}
              />
              <Input
                placeholder="Review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
              <Input
                placeholder="Launch Date"
                type="date"
                value={
                  launchDate ? moment(launchDate).format("YYYY-MM-DD") : ""
                }
                onChange={(e) => setLaunchDate(e.target.value)}
              />
            </Modal>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Product;
