import { useEffect, useState } from "react";
import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2";
import { IoChevronDownSharp } from "react-icons/io5";
import { IoIosArrowUp } from "react-icons/io";
import { Prices } from "../pages/Prices";
import { Color } from "../pages/Color";
import toast from "react-hot-toast";
import { MdOutlineDiscount } from "react-icons/md";
import { CiFilter } from "react-icons/ci";
import { useLocation } from "react-router-dom";

import { motion, AnimatePresence } from "framer-motion";
import { Modal } from "antd";

const CategoryProducts = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const name = queryParams.get("name");

  const [categories, setCategories] = useState([]);
  const [relproduct, setRelProduct] = useState([]);

  const [showFilter, setShowFilter] = useState(false);

  const [isOpen1, setIsOpen1] = useState(false);
  const toggleOpen1 = () => setIsOpen1(!isOpen1);

  const [isOpen2, setIsOpen2] = useState(false);
  const toggleOpen2 = () => setIsOpen2(!isOpen2);

  const [isOpen3, setIsOpen3] = useState(false);
  const toggleOpen3 = () => setIsOpen3(!isOpen3);

  useEffect(() => {
    const getAllCategories = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/category/getAllCategories`
        );

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        setCategories(data?.categories);
      } catch (error) {
        toast.error(error.message);
      }
    };

    getAllCategories();
  }, []);

  const handleToggleFilter = () => {
    setShowFilter(!showFilter);
  };

  useEffect(() => {
    const getRelatedProduct = async () => {
      try {
        const res = await fetch(
          `https://fakestoreapi.com/products/category/${name}`,
          {
            method: "GET",
          }
        );
        const data = await res.json();
        if (data) {
          setRelProduct(data);
        } else {
          toast.error("Product data not available.");
        }
      } catch (error) {
        console.error("Failed to fetch product", error);
      }
    };

    getRelatedProduct();
  }, [name]);

  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="container mx-auto mt-5 py-5">
        <div className="container flex items-center justify-between">
          <h1 className="inter text-sm bg-red-600 text-white p-3 rounded w-44">
            <div className="flex items-center justify-between inter">
              {name.toUpperCase()}
              <MdOutlineDiscount />
            </div>
          </h1>
          <h1>
            <div className="flex items-center justify-between inter text-sm">
              {showFilter ? "REMOVE FILTER" : "APPLY FILTER"}
              <HiOutlineAdjustmentsHorizontal
                className="mx-3 cursor-pointer hidden md:block"
                onClick={() => {
                  handleToggleFilter();
                }}
              />
              <CiFilter
                className="block sm:hidden mx-3 cursor-pointer"
                onClick={() => {
                  setOpen(true);
                }}
              />
            </div>
          </h1>
        </div>

        {/* FILTERS */}
        <div className="w-full flex mt-5">
          <div
            className={`transition-all duration-300 hidden md:block ${
              showFilter ? "md:w-1/4 md:p-4" : "md:w-0 md:p-0"
            } overflow-y-auto overflow-x-hidden h-screen`}
          >
            {showFilter && (
              <aside>
                <div className="border my-2 py-3 px-4 rounded-lg shadow-sm">
                  <span
                    className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                    onClick={toggleOpen1}
                  >
                    Filter By Price
                    <span>
                      {isOpen1 ? (
                        <IoIosArrowUp
                          onClick={toggleOpen1}
                          className="cursor-pointer"
                        />
                      ) : (
                        <IoChevronDownSharp
                          onClick={toggleOpen1}
                          className="cursor-pointer"
                        />
                      )}
                    </span>
                  </span>

                  <AnimatePresence>
                    {isOpen1 && (
                      <motion.div
                        className="pl-4 pt-2 justify-center overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                      >
                        {Prices.map((p) => (
                          <>
                            <div
                              key={p._id}
                              className="flex items-center my-2 inter text-sm"
                            >
                              <input
                                className="inp-cbx mr-2"
                                id={`price-${p._id}`}
                                type="checkbox"
                              />
                              <label
                                className="cbx flex items-center"
                                htmlFor={`price-${p._id}`}
                              >
                                <span>
                                  <svg width="12px" height="10px">
                                    <use xlinkHref="#check-4" />
                                  </svg>
                                </span>
                                <span className="ml-2 text-gray-700 text-xs">
                                  {p.name}
                                </span>
                              </label>
                            </div>
                            <hr />
                          </>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="border my-2 py-3 px-4 rounded-lg shadow-sm">
                  <span
                    className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                    onClick={toggleOpen2}
                  >
                    Filter By Category
                    <span>
                      {isOpen2 ? (
                        <IoIosArrowUp
                          onClick={toggleOpen2}
                          className="cursor-pointer"
                        />
                      ) : (
                        <IoChevronDownSharp
                          onClick={toggleOpen2}
                          className="cursor-pointer"
                        />
                      )}
                    </span>
                  </span>
                </div>
                <AnimatePresence>
                  {isOpen2 && (
                    <motion.div
                      className="pl-4 pt-2 justify-center overflow-hidden"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                    >
                      {categories.map((p) => (
                        <>
                          <div
                            key={p._id}
                            className="flex items-center my-2 inter text-sm"
                          >
                            <input
                              className="inp-cbx mr-2"
                              id={`price-${p._id}`}
                              type="checkbox"
                            />
                            <label
                              className="cbx flex items-center"
                              htmlFor={`price-${p._id}`}
                            >
                              <span>
                                <svg width="12px" height="10px">
                                  <use xlinkHref="#check-4" />
                                </svg>
                              </span>
                              <span className="ml-2 text-gray-700">
                                {p.name}
                              </span>
                            </label>
                          </div>
                          <hr />
                        </>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div
                  className="border my-2 py-3 px-4 rounded-lg shadow-sm"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <span
                    className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                    onClick={toggleOpen3}
                  >
                    Filter By Color
                    <span>
                      {isOpen3 ? (
                        <IoIosArrowUp
                          onClick={toggleOpen3}
                          className="cursor-pointer"
                        />
                      ) : (
                        <IoChevronDownSharp
                          onClick={toggleOpen3}
                          className="cursor-pointer"
                        />
                      )}
                    </span>
                  </span>
                </motion.div>
                <AnimatePresence>
                  {isOpen3 && (
                    <motion.div
                      className="border my-2 py-3 px-4 rounded-lg shadow-sm"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                    >
                      {Color.map((p) => (
                        <>
                          <div
                            key={p._id}
                            className="flex items-center my-2 inter text-sm"
                          >
                            <input
                              className="inp-cbx mr-2"
                              id={`price-${p._id}`}
                              type="checkbox"
                            />
                            <label
                              className="cbx flex items-center"
                              htmlFor={`price-${p._id}`}
                            >
                              <span>
                                <svg width="12px" height="10px">
                                  <use xlinkHref="#check-4" />
                                </svg>
                              </span>
                              <span className="ml-2 text-gray-700">
                                {p.color}
                              </span>
                            </label>
                          </div>
                          <hr />
                        </>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </aside>
            )}
          </div>

          {/* products */}
          <div className={`${showFilter ? "w-full md:w-3/4" : "w-full"} p-4`}>
            <div
              className={`${
                showFilter
                  ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2 "
                  : "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4"
              }`}
            >
              {relproduct
                .filter((product) => product.id !== 6)
                .map((product, index) => (
                  <>
                    <div
                      key={index}
                      className=" overflow-hidden flex items-center justify-center px-5 md:px-0 "
                    >
                      {/* Updated card styling */}
                      <div className="rounded-lg   w-52 h-72">
                        <div className="relative">
                          <div className="w-full h-40 bg-white flex items-center justify-center rounded-lg">
                            <img
                              src={product.image}
                              alt={product.title}
                              className="object-contain h-full"
                              style={{
                                objectFit: "cover",
                                backgroundAttachment: "fixed",
                                backgroundRepeat: "no-repeat",
                              }}
                            />
                          </div>
                          {/* Discount tag */}
                          <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs px-2 py-1 rounded inter">
                            Sale
                          </span>
                          {/* Action buttons */}
                          <div className="absolute top-2 right-2 flex space-x-2">
                            <button className="text-gray-600 hover:text-red-500">
                              <i className="fas fa-heart"></i>
                            </button>
                            <button className="text-gray-600 hover:text-red-500">
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </div>
                        {/* Product title */}
                        <h3 className="text-center mt-2 inter font-bold text-gray-800 ">
                          {product.title.length > 20
                            ? product.title.slice(0, 20) + "..."
                            : product.title}
                        </h3>

                        {/* Price and rating */}
                        <div className="flex justify-between items-center mt-2">
                          <div className="flex items-center">
                            <span className="text-red-600 font-semibold text-sm inter">
                              ${product.price}
                            </span>
                            <span className="line-through text-gray-500 text-sm ml-2 inter">
                              ${product.price + 40}
                            </span>
                          </div>
                          <span className="flex items-center inter">
                            <span className="text-yellow-500 text-sm">
                              {Array(Math.round(product.rating.rate))
                                .fill(0)
                                .map((_, i) => (
                                  <i key={i} className="fas fa-star"></i>
                                ))}
                            </span>
                            <span className="text-gray-500 text-xs ml-1">
                              ({product.rating.count})
                            </span>
                          </span>
                        </div>
                        {/* Add to Cart button */}

                        <button className="w-full  mt-3 py-2 rounded inter text-xs">
                          <img
                            src="/images/stars.png"
                            alt=""
                            className="w-16"
                          />
                        </button>
                      </div>
                    </div>
                  </>
                ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        className="block sm:hidden"
        footer={null} // Optionally remove modal footer if you don't need it
      >
        <div className="overflow-y-auto overflow-x-hidden h-full">
          <aside>
            {/* Filter by Price */}
            <div className="border my-2 py-3 px-4 rounded-lg shadow-sm">
              <span
                className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                onClick={toggleOpen1}
              >
                Filter By Price
                <span>
                  {isOpen1 ? (
                    <IoIosArrowUp
                      onClick={toggleOpen1}
                      className="cursor-pointer"
                    />
                  ) : (
                    <IoChevronDownSharp
                      onClick={toggleOpen1}
                      className="cursor-pointer"
                    />
                  )}
                </span>
              </span>

              <AnimatePresence>
                {isOpen1 && (
                  <motion.div
                    className="pl-4 pt-2 justify-center overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {Prices.map((p) => (
                      <>
                        <div
                          key={p._id}
                          className="flex items-center my-2 inter text-sm"
                        >
                          <input
                            className="inp-cbx mr-2"
                            id={`price-${p._id}`}
                            type="checkbox"
                          />
                          <label
                            className="cbx flex items-center"
                            htmlFor={`price-${p._id}`}
                          >
                            <span>
                              <svg width="12px" height="10px">
                                <use xlinkHref="#check-4" />
                              </svg>
                            </span>
                            <span className="ml-2 text-gray-700">{p.name}</span>
                          </label>
                        </div>
                        <hr />
                      </>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Filter by Category */}
            <div className="border my-2 py-3 px-4 rounded-lg shadow-sm">
              <span
                className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                onClick={toggleOpen2}
              >
                Filter By Category
                <span>
                  {isOpen2 ? (
                    <IoIosArrowUp
                      onClick={toggleOpen2}
                      className="cursor-pointer"
                    />
                  ) : (
                    <IoChevronDownSharp
                      onClick={toggleOpen2}
                      className="cursor-pointer"
                    />
                  )}
                </span>
              </span>
            </div>
            <AnimatePresence>
              {isOpen2 && (
                <motion.div
                  className="pl-4 pt-2 justify-center overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {categories.map((p) => (
                    <>
                      <div
                        key={p._id}
                        className="flex items-center my-2 inter text-sm"
                      >
                        <input
                          className="inp-cbx mr-2"
                          id={`price-${p._id}`}
                          type="checkbox"
                        />
                        <label
                          className="cbx flex items-center"
                          htmlFor={`price-${p._id}`}
                        >
                          <span>
                            <svg width="12px" height="10px">
                              <use xlinkHref="#check-4" />
                            </svg>
                          </span>
                          <span className="ml-2 text-gray-700">{p.name}</span>
                        </label>
                      </div>
                      <hr />
                    </>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Filter by Color */}
            <motion.div
              className="border my-2 py-3 px-4 rounded-lg shadow-sm"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span
                className="text-gray-800 font-medium cursor-pointer flex justify-between inter text-sm"
                onClick={toggleOpen3}
              >
                Filter By Color
                <span>
                  {isOpen3 ? (
                    <IoIosArrowUp
                      onClick={toggleOpen3}
                      className="cursor-pointer"
                    />
                  ) : (
                    <IoChevronDownSharp
                      onClick={toggleOpen3}
                      className="cursor-pointer"
                    />
                  )}
                </span>
              </span>
            </motion.div>
            <AnimatePresence>
              {isOpen3 && (
                <motion.div
                  className="border my-2 py-3 px-4 rounded-lg shadow-sm"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {Color.map((p) => (
                    <>
                      <div
                        key={p._id}
                        className="flex items-center my-2 inter text-sm"
                      >
                        <input
                          className="inp-cbx mr-2"
                          id={`price-${p._id}`}
                          type="checkbox"
                        />
                        <label
                          className="cbx flex items-center"
                          htmlFor={`price-${p._id}`}
                        >
                          <span>
                            <svg width="12px" height="10px">
                              <use xlinkHref="#check-4" />
                            </svg>
                          </span>
                          <span className="ml-2 text-gray-700">{p.color}</span>
                        </label>
                      </div>
                      <hr />
                    </>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </Modal>
    </>
  );
};

export default CategoryProducts;
