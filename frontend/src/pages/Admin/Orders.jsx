import { Button, Input, Modal, Space, Table, Typography } from "antd";
import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar.jsx";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MdCancel } from "react-icons/md";

function Orders() {
  const [order, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cancellationReason, setcancellationReason] = useState("");
  //eslint-disable-next-line
  const [status, setStatus] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  //eslint-disable-next-line
  const [currentOrderId, setCurrentOrderId] = useState(null);

  const fetchOrders = async () => {
    const dummyData = [
      {
        key: "1",
        title: "Artificial Intelligence",
        price: "$100",
        discountedPrice: "$80",
        quantity: 2,
        total: "$160",
        productImage: "https://via.placeholder.com/100",
      },
      {
        key: "2",
        title: "Machine Learning",
        price: "$120",
        discountedPrice: "$100",
        quantity: 1,
        total: "$100",
        productImage: "https://via.placeholder.com/100",
      },
    ];
    setLoading(true);
    try {
      const response = await fetch(
        "http://localhost:5000/api/order/admin/orders",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY",
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        const transformedData = data.orders.map((order, index) => ({
          key: index + 1,
          title:
            order.products.length > 0
              ? order.products[0].product.name
              : "No Product",
          price:
            order.products.length > 0
              ? `$${order.products[0].product.price}`
              : "-",
          discountedPrice: `$${order.payment.amount}`,
          quantity: order.products.length > 0 ? order.products[0].quantity : 0,
          total:
            order.products.length > 0
              ? `$${order.products[0].quantity * order.payment.amount}`
              : "-",
          status: `${order.status}`,
          reason: `${order.cancellationReason}`,
          productImage:
            order.products.length > 0 &&
            order.products[0].product.productImageURLs.length
              ? order.products[0].product.productImageURLs[0]
              : "https://via.placeholder.com/100",
        }));

        setOrders(transformedData);
      } else {
        setOrders(dummyData);
      }
    } catch (error) {
      console.log(error);
      setOrders(dummyData);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateOrder = async (event) => {
    const newStatus = event.target.value;
    setStatus(newStatus);

    try {
      const response = await fetch(
        `http://localhost:5000/api/order/updateOrderStatus/8YBdMeMsBvIfHjkh5POr`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      if (response.ok) {
        toast.success(`Order status updated to ${newStatus}`);
        // Call fetchOrders to refresh the order list
        fetchOrders();
      } else {
        toast.error("Failed to update order status");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error updating order status");
    }
  };

  const showCancelModal = (orderId) => {
    setCurrentOrderId(orderId);
    setIsModalVisible(true);
  };

  const handleCancelOrder = async () => {
    if (!cancellationReason) {
      toast.error("Please enter a cancellation reason.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/order/cancelOrder/8YBdMeMsBvIfHjkh5POr`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzA0NzM3MiwiZXhwIjoxNzI3NjUyMTcyfQ.P6-9a_di5CMcCq-VSoSMLjsQtCrBnyDo259AP0vt55A`,
          },
          body: JSON.stringify({ cancellationReason }),
        }
      );
      if (response.ok) {
        toast.success(`Order cancelled with reason: ${cancellationReason}`);
        fetchOrders(); // Refresh the orders list
        setIsModalVisible(false); // Close modal
      } else {
        toast.error("Failed to cancel order.");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error cancelling order.");
    }
  };
  const columns = [
    {
      title: "Cancel",
      align: "center",
      className: "text-sm font-semibold pop",
      render: (_, record) => (
        <div
          className="flex items-center justify-center cursor-pointer"
          onClick={() => showCancelModal(record.key)}
        >
          <MdCancel size={30} color="red" />
        </div>
      ),
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      align: "center",
      className: "text-sm font-semibold pop",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      align: "center",
      className: "text-sm pop",
    },
    {
      title: "Discounted Price",
      dataIndex: "discountedPrice",
      key: "discountedPrice",
      align: "center",
      className: "text-sm text-green-600 pop",
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      align: "center",
      className: "text-sm",
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      align: "center",
      className: "text-sm font-semibold pop",
    },
    {
      title: "Product Image",
      dataIndex: "productImage",
      key: "productImage",
      align: "center",
      render: (imageUrl) => (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img src={imageUrl} alt="Product" width="50" height="50" />
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      align: "center",
      className: "text-sm font-semibold pop",
      render: (text, record) => {
        return (
          <select
            value={record.status}
            onChange={handleUpdateOrder}
            className={`px-4 py-2 border rounded text-sm pop  ${
              record.status === "Not Processed"
                ? "text-black"
                : record.status === "Processing"
                ? "text-orange-500"
                : record.status === "Shipped"
                ? "text-blue-600"
                : record.status === "Delivered"
                ? "text-green-900"
                : record.status === "Cancelled"
                ? "text-rose-600"
                : "text-black"
            }`}
          >
            <option value="Not Processed">Not Processed</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        );
      },
    },
    {
      title: "Reason",
      dataIndex: "reason",
      key: "cancellationReason",
      align: "center",
      className: "text-sm font-semibold pop",
      render: (cancellationReason) => {
        return <p className="text-rose-700">{cancellationReason}</p>;
      },
    },
  ];

  return (
    <Layout>
      <div className="w-full flex min-h-screen ">
        <SideBar />
        <div className="w-full p-6 bg-white shadow-lg rounded-lg bg-gray-200 ">
          <Space size={20} direction="vertical" className="w-full">
            <Typography.Title level={3} className="text-gray-800 pop">
              Orders
            </Typography.Title>

            <Table
              loading={loading}
              columns={columns}
              dataSource={order}
              pagination={{
                pageSize: 5,
                position: ["bottomCenter"],
              }}
              bordered
              className="bg-white rounded-lg shadow-md pop"
              scroll={{ x: true }}
            />
          </Space>
        </div>
      </div>

      {/* Modal for cancellation reason */}
      <Modal
        title="Cancel Order"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button
            key="back"
            onClick={() => setIsModalVisible(false)}
            className="pop"
          >
            Close
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleCancelOrder}
            className="pop"
          >
            Submit
          </Button>,
        ]}
        centered
      >
        <Input
          placeholder="Enter cancellation reason"
          className="py-3 pop"
          value={cancellationReason}
          onChange={(e) => setcancellationReason(e.target.value)}
        />
      </Modal>
    </Layout>
  );
}

export default Orders;
