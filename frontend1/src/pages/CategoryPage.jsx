import { useState } from "react";
import { MdOutlinePanoramaVerticalSelect } from "react-icons/md";
import { CiShoppingBasket, CiHeart, CiPizza } from "react-icons/ci";
import { PiDressLight, PiFanThin } from "react-icons/pi";
import { useNavigate } from "react-router-dom";

const categories = [
  { name: "Groceriess", icon: CiShoppingBasket },
  { name: "Fashion & Apparel", icon: PiDressLight },
  { name: "Electronics", icon: PiFanThin },
  { name: "Health", icon: CiHeart },
  { name: "Groceriess", icon: CiShoppingBasket },
  { name: "General", icon: CiPizza },
];

const CategoryPage = () => {
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const navigate = useNavigate();

  return (
    <>
      <div className="container mx-auto mt-5">
        <div className="flex items-center">
          <MdOutlinePanoramaVerticalSelect
            color="crimson"
            size={25}
            className="mx-2"
          />
          <h1 className="inter font-bold text-red-700">Categories</h1>
        </div>
        <div className="flex mt-5 pt-5">
          <h1
            className="inter text-xl mx-2 md:text-3xl"
            style={{ fontWeight: "650" }}
          >
            Browse By Category
          </h1>
        </div>

        <div className="flex mt-5 pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-16">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <div
                  onClick={() => {
                    navigate(
                      `/products/category/?name=${category.name.toLowerCase()}`
                    );
                  }}
                  key={index}
                  className="flex flex-col items-center justify-center w-40 h-40 hover:cursor-pointer hover:bg-red-700 hover:text-white border border-gray-300 rounded-lg shadow-md"
                  onMouseEnter={() => setHoveredCategory(index)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <Icon
                    className={`w-12 h-12 text-gray-900 ${
                      hoveredCategory === index ? "text-white" : ""
                    }`}
                  />
                  <p
                    className={`mt-2 text-sm font-medium text-gray-700 inter ${
                      hoveredCategory === index ? "text-white" : "text-black"
                    }`}
                  >
                    {category.name}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryPage;
