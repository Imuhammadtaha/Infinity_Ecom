import { useEffect, useState } from "react";
import { Button, Modal, Spin, Table, message } from "antd";
import { MdDelete } from "react-icons/md";
import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar";

const Rating = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentReviewId, setCurrentReviewId] = useState(null);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/product/getAllProducts`,
        {
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw", // Replace with your actual token
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch reviews for the selected product
  const fetchReviews = async (productId) => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/review/getReviewsByProduct/${productId}`,
        {
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw", // Replace with your actual token
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Delete a review
  const deleteReview = async (reviewId) => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/review/deleteReview/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw", // Replace with your actual token
          },
        }
      );

      if (response.ok) {
        message.success("Review deleted successfully");
        fetchReviews(selectedProductId); // Refresh reviews after deletion
      } else {
        message.error("Failed to delete review");
      }
    } catch (error) {
      console.error("Error deleting review:", error);
    } finally {
      setLoading(false);
      setCurrentReviewId(null); // Clear current review ID
      setIsModalVisible(false); // Close delete modal
    }
  };

  const columns = [
    {
      title: "Product Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <Button type="link" onClick={() => handleProductClick(record.id)}>
          {text}
        </Button>
      ),
    },
    {
      title: "Image",
      dataIndex: "img",
      key: "image",
      render: (img) => (
        <img src={img} alt="Product" style={{ width: 50, height: 50 }} />
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Reviews",
      key: "reviews",
      render: (text, record) => (
        <Button onClick={() => handleProductClick(record.id)}>
          View Reviews
        </Button>
      ),
    },
  ];

  const handleProductClick = (productId) => {
    setSelectedProductId(productId);
    fetchReviews(productId); // Fetch reviews for the clicked product
  };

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
            </div>
            <Table
              dataSource={products}
              columns={columns}
              pagination={{ pageSize: 10 }}
            />

            {/* Reviews for the selected product */}
            {selectedProductId && reviews.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold">Reviews</h2>
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="flex justify-between items-center my-4"
                  >
                    <p>
                      {review.rating} Stars: {review.comment}
                    </p>
                    <Button
                      type="link"
                      danger
                      icon={<MdDelete />}
                      onClick={() => {
                        setCurrentReviewId(review.id);
                        setIsModalVisible(true);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Confirmation Modal for Deleting Review */}
            <Modal
              title="Delete Review"
              visible={isModalVisible}
              onOk={() => deleteReview(currentReviewId)}
              onCancel={() => setIsModalVisible(false)}
            >
              <p>Are you sure you want to delete this review?</p>
            </Modal>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Rating;
