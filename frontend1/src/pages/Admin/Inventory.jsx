import { useEffect, useState } from "react";
import { Button, Modal, Spin, Table, message, Select } from "antd";
import { MdDelete } from "react-icons/md";
import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar";

const Inventory = () => {
  const [loading, setLoading] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAddInventoryModalVisible, setIsAddInventoryModalVisible] =
    useState(false);
  const [currentInventoryId, setCurrentInventoryId] = useState(null);
  const [quantity, setQuantity] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/inventory/getInventory`,
        {
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setInventory(data.inventory);
      }
    } catch (error) {
      console.error("Error fetching inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/product/getAllProducts`,
        {
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchProducts();
  }, []);

  const deleteInventoryItem = async (id) => {
    if (!id) {
      message.error("No inventory ID provided");
      return;
    }

    try {
      setLoading(true);
      console.log("Deleting inventory item with ID:", id);
      const response = await fetch(
        `http://localhost:5000/api/inventory/delete-inventory/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
        }
      );

      if (response.ok) {
        message.success("Inventory item deleted successfully");
        fetchInventory(); // Refresh inventory after deletion
      } else {
        message.error("Failed to delete inventory item");
      }
    } catch (error) {
      console.error("Error deleting inventory item:", error);
    } finally {
      setLoading(false);
      setCurrentInventoryId(null);
      setIsModalVisible(false);
    }
  };

  const updateInventoryItem = async (id, pid) => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/inventory/update-inventory/${id}/${pid}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
          body: JSON.stringify({ qty: quantity }),
        }
      );

      if (response.ok) {
        message.success("Inventory updated successfully");
        fetchInventory();
      } else {
        message.error("Failed to update inventory");
      }
    } catch (error) {
      console.error("Error updating inventory:", error);
    } finally {
      setLoading(false);
      setQuantity(0);
    }
  };

  const addInventoryItem = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/inventory/addToInventory`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNzI1MTU0OCwiZXhwIjoxNzI3ODU2MzQ4fQ.OHT1vGh9hQPuOoGT-qILyzr3V7mIsZBi7wVAREFQDjw",
          },
          body: JSON.stringify({ pid: selectedProductId, qty: quantity }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        message.success("Inventory added successfully");
        fetchInventory(); // Refresh inventory after addition
      } else {
        message.error(data.error || "Failed to add inventory");
      }
    } catch (error) {
      console.error("Error adding inventory:", error);
    } finally {
      setLoading(false);
      setQuantity(0);
      setSelectedProductId(null);
      setIsAddInventoryModalVisible(false);
    }
  };

  const columns = [
    {
      title: "Product Name",
      key: "productName",
      render: (text, record) => <span>{record.product?.name || "N/A"}</span>,
    },
    {
      title: "Image",
      key: "image",
      render: (text, record) => (
        <img
          src={record.product?.productImageURLs?.[0] || "/default-image.png"}
          alt="Product"
          style={{ width: 50, height: 50 }}
        />
      ),
    },
    {
      title: "Stock Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Price",
      key: "price",
      render: (text, record) => <span>${record.product?.price || "N/A"}</span>,
    },
    {
      title: "Actions",
      key: "actions",
      render: (text, record) => (
        <div>
          <Button
            onClick={() => {
              setCurrentInventoryId(record.id);
              setQuantity(record.quantity);
            }}
            className="mr-2"
            type="primary"
          >
            Update Quantity
          </Button>
          <Button
            type="link"
            danger
            icon={<MdDelete />}
            onClick={() => {
              setCurrentInventoryId(record.id);
              setIsModalVisible(true);
            }}
          />
        </div>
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
              <h1 className="text-2xl font-bold">Inventory Management</h1>
              <Button
                type="primary"
                onClick={() => setIsAddInventoryModalVisible(true)}
              >
                Add Inventory
              </Button>
            </div>
            <Table
              dataSource={inventory}
              columns={columns}
              pagination={{ pageSize: 10 }}
            />

            <Modal
              title="Delete Inventory Item"
              visible={isModalVisible}
              onOk={() => deleteInventoryItem(currentInventoryId)}
              onCancel={() => setIsModalVisible(false)}
            >
              <p>Are you sure you want to delete this inventory item?</p>
            </Modal>

            <Modal
              title="Update Inventory Quantity"
              visible={currentInventoryId !== null}
              onOk={() =>
                updateInventoryItem(
                  currentInventoryId,
                  inventory.find((item) => item.id === currentInventoryId)
                    ?.product.id
                )
              }
              onCancel={() => {
                setCurrentInventoryId(null);
                setQuantity(0);
              }}
            >
              <p>Update Quantity:</p>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={0}
              />
            </Modal>

            <Modal
              title="Add Inventory"
              visible={isAddInventoryModalVisible}
              onOk={addInventoryItem}
              onCancel={() => setIsAddInventoryModalVisible(false)}
            >
              <p>Select Product:</p>
              <Select
                style={{ width: "100%" }}
                placeholder="Select a product"
                onChange={(value) => setSelectedProductId(value)}
                value={selectedProductId}
              >
                {products.map((product) => (
                  <Select.Option key={product.id} value={product.id}>
                    {product.name}
                  </Select.Option>
                ))}
              </Select>
              <p>Quantity:</p>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={0}
              />
            </Modal>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Inventory;
