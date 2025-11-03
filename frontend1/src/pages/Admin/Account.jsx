import { useEffect, useState } from "react";
import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar";
import toast from "react-hot-toast";
import { Row, Col, Card, Tag, Spin, Button, Input, Modal } from "antd";
import { useForm, Controller } from "react-hook-form";
import {
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
  ShopOutlined,
  HistoryOutlined,
  TeamOutlined,
  FileTextOutlined,
  GlobalOutlined,
} from "@ant-design/icons";

const Account = () => {
  const { control, handleSubmit } = useForm();
  const [account, setAccount] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      console.log(data);
      const response = await fetch(
        `http://localhost:5000/api/admin/update-account`,
        {
          method: "PUT",
          headers: {
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );
      if (response.ok) {
        toast.success("Account Updated Successfully");
      } else {
        toast.error("Account Not Updated");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error Occured While Updating");
    }
    setLoading(false);
    setIsModalVisible(false);
  };
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/admin/account/sApTcmDsi4VHEtMKfviTIj6EUdk2`,
          {
            method: "GET",
            headers: {
              Authorization:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY",
            },
          }
        );
        const data = await response.json();
        if (data) {
          setAccount(data.user);
        }
      } catch (error) {
        console.log(error);
        toast.error("Error Occured While Fetching");
      }
    };
    fetchAccount();
  }, []);
  const showCancelModal = () => {
    setIsModalVisible(true);
  };
  return (
    <Layout>
      <div className="w-full flex">
        <SideBar />
        {loading ? (
          <>
            {" "}
            <div className="container flex justify-center items-center min-h-screen">
              <Spin size="large" />
            </div>
          </>
        ) : (
          <>
            {" "}
            {account ? (
              <>
                {" "}
                <div className="w-full p-8 bg-gray-100">
                  <div className="container flex justify-between">
                    <h1 className="text-4xl font-extrabold mb-6 text-center text-gray-800 mont">
                      {account.name}
                    </h1>

                    <p
                      className="text-blue-600 underline cursor-pointer"
                      onClick={() => showCancelModal()}
                      data-bs-toggle="modal"
                      data-bs-target="#exampleModal"
                    >
                      Update Profile
                    </p>
                  </div>
                  <Row gutter={24}>
                    <Col span={12}>
                      <Card
                        title="User Information"
                        className="bg-white shadow-md rounded-md"
                      >
                        <p className="text-lg my-3 pop flex items-center">
                          <MailOutlined className="mr-2 text-xl" />
                          <strong>Email:</strong> {account.email}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <PhoneOutlined className="mr-2 text-xl" />
                          <strong>Phone:</strong> {account.phone}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <HomeOutlined className="mr-2 text-xl" />
                          <strong>Address:</strong> {account.address}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <ShopOutlined className="mr-2 text-xl" />
                          <strong>Shop Name:</strong> {account.shopName}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <HistoryOutlined className="mr-2 text-xl" />
                          <strong>Shop History:</strong> {account.shopHistory}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Since:</strong>{" "}
                          {new Date(account.since).toLocaleDateString()}
                        </p>
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card
                        title="Shop Details"
                        className="bg-white shadow-md rounded-md"
                      >
                        <p className="text-lg my-3 flex items-center">
                          <TeamOutlined className="mr-2 text-xl" />
                          <strong>Employees:</strong> {account.noOfEmploye}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Orders at Once:</strong>{" "}
                          {account.ordersAtOnce}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <GlobalOutlined className="mr-2 text-xl" />
                          <strong>Shipping:</strong> {account.shipping}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Products:</strong>{" "}
                          {account.products?.join(", ") || "No products"}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Category:</strong>{" "}
                          {account.category.join(", ")}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Inventory:</strong>{" "}
                          {account.inventory.join(", ")}
                        </p>
                        <p className="text-lg my-3 flex items-center">
                          <FileTextOutlined className="mr-2 text-xl" />
                          <strong>Product Count:</strong> {account.productCount}
                        </p>
                      </Card>
                    </Col>
                  </Row>

                  <Card
                    className="mt-6 bg-white shadow-md rounded-md"
                    title="User Status"
                  >
                    <div className="flex space-x-4">
                      <Tag color={account.isFlagged ? "red" : "green"}>
                        {account.isFlagged ? "Flagged" : "Not Flagged"}
                      </Tag>
                      <Tag color={account.isDeleted ? "red" : "green"}>
                        {account.isDeleted ? "Deleted" : "Active"}
                      </Tag>
                      <Tag color={account.isBanned ? "red" : "green"}>
                        {account.isBanned ? "Banned" : "Not Banned"}
                      </Tag>
                      <Tag color={account.isVerified ? "blue" : "orange"}>
                        {account.isVerified ? "Verified" : "Unverified"}
                      </Tag>
                      <Tag color={account.isPromoted ? "gold" : "default"}>
                        {account.isPromoted ? "Promoted" : "Not Promoted"}
                      </Tag>
                    </div>
                  </Card>
                </div>
              </>
            ) : (
              <>
                {" "}
                <div className="container flex justify-center items-center min-h-screen">
                  <Spin size="large" />
                </div>
              </>
            )}
          </>
        )}
      </div>
      <Modal
        title="Edit Profile"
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
            className="pop"
            onClick={handleSubmit(onSubmit)} // Ensure handleSubmit is applied here
          >
            Submit
          </Button>,
        ]}
        centered
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          {" "}
          {/* Ensure the form is wrapped properly */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter new name"
                className="py-3 pop my-1"
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter new phone"
                className="my-1 py-3 pop"
              />
            )}
          />
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter new address"
                className="my-1 py-3 pop"
              />
            )}
          />
          <Controller
            name="shopHistory"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter new shopHistory"
                className="my-1 py-3 pop"
              />
            )}
          />
          <Controller
            name="shipping"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter new shipping"
                className="my-1 py-3 pop"
              />
            )}
          />
        </form>
      </Modal>
    </Layout>
  );
};

export default Account;
