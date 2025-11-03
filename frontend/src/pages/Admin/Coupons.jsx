import { useEffect, useState } from "react";
import { Button, Input, Modal, Spin } from "antd";

import moment from "moment";
import { HiPencilAlt } from "react-icons/hi";
import { MdDelete } from "react-icons/md";
import { IoIosAddCircleOutline } from "react-icons/io";

import Layout from "./Admin_components/Layout";
import SideBar from "./Admin_components/SideBar";
import toast from "react-hot-toast";

const Coupons = () => {
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModalVisible1, setIsModalVisible1] = useState(false);
  const [isModalVisible2, setIsModalVisible2] = useState(false);

  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [updatedCode, setUpdatedCode] = useState("");
  const [date, setDate] = useState();
  const [updateDiscount, setUpdatedDiscount] = useState("");

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/coupon/get-all-coupons`,
        {
          headers: {
            Authorization:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY",
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setLoading(false);

        const transformedData = data.coupons.map((coupon, index) => ({
          id: coupon.id,
          key: index + 1,
          code: coupon.code,
          discount: coupon.discount,
          createdAt: moment
            .unix(coupon.createdAt._seconds)
            .format("MM/DD/YYYY"),
          expirationDate: moment
            .unix(coupon.expirationDate._seconds)
            .format("MM/DD/YYYY"),
        }));
        setCoupon(transformedData);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const showCancelModal = (orderId) => {
    setCurrentOrderId(orderId);
    setIsModalVisible(true);
  };
  const showCancelModal1 = (orderId) => {
    setCurrentOrderId(orderId);
    setIsModalVisible1(true);
  };
  const showCancelModal2 = () => {
    setIsModalVisible2(true);
  };

  const updateCoupon = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/coupon/update-coupon/${currentOrderId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY`,
          },
          body: JSON.stringify({ code: updatedCode, discount: updateDiscount }),
        }
      );
      if (response.ok) {
        setLoading(false);

        toast.success(`Coupon updated Successfully`);
        fetchCoupons();
      } else {
        toast.error("Failed to update Coupon status");
      }
    } catch (error) {
      setLoading(false);

      console.log(error);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const respone = await fetch(
        `http://localhost:5000/api/coupon/delete-coupon/${currentOrderId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY`,
          },
        }
      );
      if (respone.ok) {
        setLoading(false);

        toast.success("Coupon deleted Successfully");
        fetchCoupons();
      } else {
        setLoading(false);

        toast.error("Error Occured");
      }
    } catch (error) {
      console.log(error);
      setLoading(false);

      toast.error(`Error Occured While Deleting`);
    }
  };

  const handleCreateCoupon = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/coupon/create-coupon`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOiJzQXBUY21Ec2k0VkhFdE1LZnZpVElqNkVVZGsyIiwiZW1haWwiOiJhZG1pbjExQGdtYWlsLmNvbSIsImlhdCI6MTcyNjczMTYwNSwiZXhwIjoxNzI3MzM2NDA1fQ.mRhoLTAQErrseNsOrxeXmxLTkykhQHxEN134Sbq17mY`,
          },
          body: JSON.stringify({
            code: updatedCode,
            discount: updateDiscount,
            expirationDate: date,
          }),
        }
      );
      if (response.ok) {
        setLoading(false);

        toast.success("Coupon Created Successfully");
        fetchCoupons();
      }
    } catch (error) {
      setLoading(false);

      console.log(error);
      toast.error("Error Occured While Creating");
    }
  };

  return (
    <Layout>
      <div className="w-full flex">
        <SideBar />
        {loading ? (
          <>
            <div className="container flex justify-center items-center min-h-screen">
             
                <Spin size="large" />
              </div>
         
          </>
        ) : (
          <>
            {" "}
            <div className="w-full p-10">
              <div className="flex items-center justify-between text-center bg-gray-100 p-5 pop">
                <span className="text-xl">Create New Coupon</span>
                <IoIosAddCircleOutline
                  size={25}
                  onClick={() => showCancelModal2()}
                  data-bs-toggle="modal"
                  data-bs-target="#exampleModal"
                  className="cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-auto">
                {coupon.map((coupon, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 shadow-xl rounded-2xl p-8 mt-4 w-full transform transition duration-500 hover:scale-105"
                  >
                    <h2 className="text-3xl font-extrabold text-white mb-6 tracking-wide mont">
                      <div className="flex justify-between items-center">
                        {coupon.code}
                        <HiPencilAlt
                          onClick={() => showCancelModal(coupon.id)}
                          data-bs-toggle="modal"
                          data-bs-target="#exampleModal"
                          style={{ cursor: "pointer" }}
                        />
                        <MdDelete
                          onClick={() => showCancelModal1(coupon.id)}
                          data-bs-toggle="modal"
                          data-bs-target="#exampleModal"
                          className="cursor-pointer"
                        />
                      </div>
                    </h2>
                    <div className="text-white text-lg mb-4">
                      <p>
                        <span className="font-semibold pop">Discount:</span>{" "}
                        {coupon.discount}%
                      </p>
                      <p>
                        <span className="font-semibold pop">Expires on:</span>{" "}
                        {new Date(coupon.expirationDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="border-t border-white border-opacity-30 pt-4 mt-4">
                      <p className="text-sm text-white text-opacity-80 pop">
                        Created at:{" "}
                        {new Date(coupon.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      {/* EDIT COUPON MODAL */}
      <Modal
        title="Edit Coupon"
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
            onClick={updateCoupon}
          >
            Submit
          </Button>,
        ]}
        centered
      >
        <Input
          placeholder="Enter new Code"
          className="py-3 pop my-1"
          onChange={(e) => {
            setUpdatedCode(e.target.value);
          }}
        />
        <Input
          placeholder="Enter new Discount"
          className=" my-1 py-3 pop"
          onChange={(e) => {
            setUpdatedDiscount(e.target.value);
          }}
        />
      </Modal>

      {/* DELETE COUPON MODAL */}
      <Modal
        title="Delete Coupon"
        open={isModalVisible1}
        onCancel={() => setIsModalVisible1(false)}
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
            className="pop bg-red-600 text-white"
            onClick={handleDelete}
          >
            Delete
          </Button>,
        ]}
        centered
      >
        <h1 className="text-red-700 text-md">Are you sure to delete?</h1>
      </Modal>

      {/* CREATE COUPON MODAL */}
      <Modal
        title="Create New Coupon"
        open={isModalVisible2}
        onCancel={() => setIsModalVisible2(false)}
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
            className="pop bg-lime-600 text-white"
            onClick={handleCreateCoupon}
          >
            Create
          </Button>,
        ]}
        centered
      >
        <Input
          placeholder="Enter Code"
          className="py-3 pop my-1"
          onChange={(e) => {
            setUpdatedCode(e.target.value);
          }}
        />
        <Input
          placeholder="Enter Discount"
          className=" my-1 py-3 pop"
          onChange={(e) => {
            setUpdatedDiscount(e.target.value);
          }}
        />
        <Input
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
          }}
          placeholder="Enter Expiration Date"
          type="Date"
          className=" my-1 py-3 pop"
        />
      </Modal>
    </Layout>
  );
};

export default Coupons;
