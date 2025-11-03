import { useEffect, useState } from "react";
import ImageZoom from "react-medium-image-zoom";
import toast from "react-hot-toast";
import { FaCartShopping } from "react-icons/fa6";
import { IoIosHeartEmpty } from "react-icons/io";
import { TbTruckDelivery } from "react-icons/tb";
import { MdOutlineCurrencyExchange } from "react-icons/md";
import Slider from "react-slick";

const ProductDetails = () => {
  const [product, setProduct] = useState({});
  const [mainImg, setMainImage] = useState("");
  const [relproduct, setRelProduct] = useState([]);

  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    const getSingleProduct = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/product/getProduct/Y6zIvcEAL5BJvSDhVcSv`,
          { method: "GET" }
        );
        const data = await res.json();
        if (data && data.product) {
          setProduct(data.product);
          // Set the first image as the selected image initially
          if (data.product.productImageURLs?.length > 0) {
            setSelectedImage(data.product.productImageURLs[0]);
          }
        } else {
          toast.error("Product data not available.");
        }
      } catch (error) {
        console.error("Failed to fetch product", error);
      }
    };

    getSingleProduct();
  }, []);

  const settings = {
    dots: false,
    autoPlay: true,

    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  useEffect(() => {
    const getRelatedProduct = async () => {
      try {
        const res = await fetch(`https://fakestoreapi.com/products`, {
          method: "GET",
        });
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
  }, []);

  return (
    <>
      <div className="container mx-auto justify-center block md:flex ">
        <div className="w-full md:w-2/4 p-5 block md:flex h-2vh overflow-hidden ">
          <div className="left-grid  me-4  hidden md:block">
            <div className=" h-20 w-20 md:h-20 md:w-20 md:block">
              {product.productImageURLs?.map((img, index) => (
                <>
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                </>
              ))}
            </div>
          </div>
          <div className="right-main-img h-full w-full">
            <div className="w-full ">
              <ImageZoom zoomImg={300}>
                <img
                  src={mainImg ? mainImg : selectedImage}
                  alt=""
                  className="h-full w-full object-cover "
                  style={{
                    width: "100%",
                    height: "100vh",

                    objectFit: "cover",
                    backgroundAttachment: "fixed",
                    backgroundRepeat: "no-repeat",
                  }}
                />
              </ImageZoom>
            </div>
          </div>
          <div className="left-grid  me-4 flex md:hidden">
            <div className="h-20 w-20 md:h-28 md:w-28 flex md:block ">
              {product.productImageURLs?.map((img, index) => (
                <>
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                  <img
                    src={img}
                    alt=""
                    className="rounded-lg m-2 md:my-3  cursor-pointer"
                    key={index}
                    onMouseOver={() => {
                      setMainImage(img);
                    }}
                  />
                </>
              ))}
            </div>
          </div>
        </div>
        <div className="w-full md:w-2/4 p-5">
          <h1 className="font-bold mont text-gray-800 my-0">{product.name}</h1>
          <div className="flex w-full items-center my-1">
            <img src="/images/stars.png" alt="" className="w-16 me-1" />
            <span className="ms-1 text-xs mont text-gray-500">(1 Review)</span>
          </div>
          <h1 className="dada">${product.price}.00</h1>
          <h1 className="pop text-sm my-2 text-gray-600">
            {product.productDetails} Lorem ipsum dolor sit amet consectetur
            adipisicing elit. Minus tempore similique, nulla dolore nesciunt
            blanditiis quasi facere veniam quis recusandae sequi, quidem neque
            officia alias quae! Nemo in eos molestiae!
          </h1>

          <div className="my-3 text-black bg-black">
            <hr className="border-0 h-0.5 bg-gray-500" />
          </div>

          <div className="flex flex-wrap  items-center">
            <h1 className="pop text-sm">Colours Available:</h1>
            {product.colorAvailable &&
              product.colorAvailable.length > 0 &&
              product.colorAvailable.map((color, index) => (
                <>
                  <div
                    key={index}
                    className="w-4 h-4 m-2 rounded-full flex justify-center items-center"
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{ backgroundColor: color }}
                    ></div>
                  </div>
                </>
              ))}
          </div>

          <div className="flex flex-wrap  items-center my-3">
            <h1 className="pop text-sm">Sizes Available:</h1>
            {product.size &&
              product.size.length > 0 &&
              product.size.map((item, index) => (
                <>
                  <div
                    key={index}
                    className="w-4 h-4 m-2 rounded-full flex justify-center items-center"
                  >
                    <div className="border border-black flex items-center justify-center p-1 text-xs h-6 w-6 rob rounded">
                      {item}
                    </div>
                  </div>
                </>
              ))}
          </div>

          <div className="flex items-center space-x-2">
            {/* Decrease Button */}
            <button className="border border-gray-300 flex items-center justify-center h-10 w-10 rounded-md hover:bg-gray-200 transition">
              <p className="text-lg font-semibold dada">-</p>
            </button>

            {/* Quantity Display */}
            <div className="border border-gray-300 flex items-center justify-center h-10 w-20 rounded-md">
              <h1 className="text-sm font-medium dada">1</h1>
            </div>

            {/* Increase Button */}
            <button className="border border-gray-300  flex items-center justify-center h-10 w-10 rounded-md bg-red-600 text-white transition">
              <p className="text-lg font-semibold dada">+</p>
            </button>
          </div>

          <div className="mt-4 bg-gray-900 text-white pop flex items-center justify-center p-4 w-52">
            <button className=" pop">
              <div className="flex items-center text-xs">
                Add To Cart{" "}
                <FaCartShopping className="mx-1 bg-black" color="white" />
              </div>
            </button>
          </div>

          <div className="mt-4 bg-white text-black border border-black pop flex items-center justify-center p-4 w-52">
            <button className=" pop">
              <div className="flex items-center text-xs">
                Add To Wishlist
                <IoIosHeartEmpty className="mx-1 bg-white" color="black" />
              </div>
            </button>
          </div>

          <div className="w-full border border-black mt-5 mb-3">
            <div className="upper p-4 border border-gray-300 rounded">
              <div className="flex items-center">
                <div className="icon mr-4 text-2xl text-gray-800">
                  <TbTruckDelivery />
                </div>
                <div className="text">
                  <p className="font-semibold text-sm pop text-gray-800">
                    Free Delivery
                  </p>
                  <p className="text-xs text-gray-600 underline ">
                    Enter your postal code for Delivery Availability
                  </p>
                </div>
              </div>
            </div>

            <div className="upper p-4 border border-gray-300 rounded">
              <div className="flex items-center">
                <div className="icon mr-4 text-2xl text-gray-800">
                  <MdOutlineCurrencyExchange />
                </div>
                <div className="text">
                  <p className="font-semibold text-sm pop text-gray-800">
                    Easy Returns
                  </p>
                  <p className="text-xs text-gray-600 pop">
                    Easy returns with money back gurantee.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto justify-center block md:flex px-5">
        <div className="col-span-full shadow-sm w-full">
          <div className="mt-2 flex">
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Be The One To Judge"
              required
              className="pop px-2 block w-full  border-0 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            />
            <button
              type="submit"
              className="mont d-flex shadow-md items-center bg-black px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-black-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Add
            </button>
          </div>
        </div>
      </div>
      <div className="container px-5 mx-auto my-5 dada">
        {product.review ? (
          <div className="review bg-white shadow-md rounded-lg p-6 mb-4">
            {/* Reviewer Info */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-md font-semibold">
                  From{" "}
                  <span className="font-medium text-gray-700">
                    Muhammad Taha
                  </span>
                </h1>
                <h2 className="text-sm text-gray-500">mail@test.com</h2>
              </div>
              <div className="flex items-center">
                {/* Star Ratings */}
                <div className="flex text-yellow-400">
                  {/* Example 5-star rating */}
                  {[...Array(5)].map((_, index) => (
                    <svg
                      key={index}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                    >
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-500">(5.0)</span>
              </div>
            </div>

            <hr className="my-4" />

            {/* Review Content */}
            <p className="text-gray-700 leading-relaxed">
              Review: {product.review}
            </p>

            <hr className="my-4" />

            {/* Review Date */}
            <div className="text-sm text-gray-500">
              Reviewed on:{" "}
              <span className="font-medium">September 28, 2024</span>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="text-gray-700 font-semibold text-lg">
              No Reviews Yet
            </p>
          </div>
        )}
      </div>

      <div className="container mx-auto">
        <h1 className="font-medium text-red-700 inter my-5 text-sm pop">
          Related Products
        </h1>
        <Slider {...settings}>
          {relproduct.map((product, index) => (
            <div
              key={index}
              className=" overflow-hidden flex items-center justify-center px-5 md:px-0 "
            >
              {/* Updated card styling */}
              <div className="rounded-lg  hover:shadow-lg w-52 h-72">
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
                  <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded pop">
                    -40%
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
                <h3 className="text-center mt-2 pop font-bold text-gray-800 ">
                  {product.title.length > 20
                    ? product.title.slice(0, 20) + "..."
                    : product.title}
                </h3>

                {/* Price and rating */}
                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center">
                    <span className="text-red-600 font-semibold text-lg dada">
                      ${product.price}
                    </span>
                    <span className="line-through text-gray-500 text-sm ml-2 dada">
                      ${product.price + 40}
                    </span>
                  </div>
                  <span className="flex items-center mont">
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
                {/* <button className="w-full bg-black text-white mt-3 py-2 rounded pop text-xs">
                  Add To Cart
                </button> */}
                <button className="w-full  mt-3 py-2 rounded pop text-xs">
                  <img src="/images/stars.png" alt="" className="w-16" />
                </button>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </>
  );
};

export default ProductDetails;
