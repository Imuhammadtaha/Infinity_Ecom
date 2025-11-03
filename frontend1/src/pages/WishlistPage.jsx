import { useEffect, useState } from "react";
import { Table } from "antd";
import toast from "react-hot-toast";
import { CiEdit } from "react-icons/ci";
import { IoIosCloseCircleOutline } from "react-icons/io";

const WishlistPage = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const getRelatedProduct = async () => {
      try {
        const res = await fetch(`https://fakestoreapi.com/products`, {
          method: "GET",
        });
        const data = await res.json();
        if (data) {
          setProducts(data.slice(0, 3));
        } else {
          toast.error("Product data not available.");
        }
      } catch (error) {
        console.error("Failed to fetch product", error);
      }
    };

    getRelatedProduct();
  }, []);

  const columns = [
    {
      title: "",
      dataIndex: "",
      key: "cross",
      render: () => (
        <h1 className="text-red-600">
          <IoIosCloseCircleOutline size={20} />
        </h1>
      ),
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image) => (
        <img
          src={image}
          alt="product"
          className="w-16 h-16 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16"
        />
      ),
    },
    {
      title: "Product Name",
      dataIndex: "title",
      key: "title",
      render: (text) => (
        <span className="font-semibold inter text-xxs sm:text-xs md:text-sm lg:text-sm">
          {text}
        </span>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price) => (
        <span className="dada text-sm sm:text-xs md:text-sm lg:text-sm">
          $&nbsp;{price}
        </span>
      ),
    },
    {
      title: "Stock",
      key: "stock",
      render: () => (
        <span className="text-green-600 inter text-xs sm:text-xs md:text-sm lg:text-sm">
          In Stock
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: () => (
        <button className="bg-black text-white p-2 w-full w-48 sm:w-6 md:w-28 lg:w-32 inter text-sm sm:text-xs md:text-sm lg:text-sm">
          Add to Cart
        </button>
      ),
    },
  ];

  return (
    <div className="container mx-auto mt-5">
      <div className="wishlist-container p-4">
        <h1 className="text-2xl font-medium mb-4 inter">
          <div className="flex items-center">
            My Wishlist
            <CiEdit className="mx-2" />
          </div>
        </h1>
        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          pagination={false}
          className="custom-table"
          scroll={{ x: true }}
        />
      </div>
    </div>
  );
};

export default WishlistPage;
