import {
    ShoppingCartOutlined,
    UserOutlined,
    TagsOutlined,
    ProductFilled
} from "@ant-design/icons";
import { Menu } from "antd";
import { useEffect, useState } from "react";
import {  MdInventory, MdRateReview } from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";

function SideMenu() {
    const location = useLocation();
    const [selectedKeys, setSelectedKeys] = useState("/");

    useEffect(() => {
        const pathName = location.pathname;
        setSelectedKeys(pathName);
    }, [location.pathname]);

    const navigate = useNavigate();
    return (
        <div className="SideMenu">
            <Menu
                className="SideMenuVertical"
                mode="vertical"
                onClick={(item) => {
                    //item.key
                    navigate(item.key);
                }}
                selectedKeys={[selectedKeys]}
                items={[
                    {
                        label: "Products",
                        key: "/product",
                        icon: <ProductFilled />,
                    },
                    {
                        label: "Orders",
                        key: "/",
                        icon: <ShoppingCartOutlined />,
                    },
                    {
                        label: "Inventory",
                        key: "/inventory",
                        icon: <MdInventory />,
                    },
                    {
                        label: "Rating",
                        key: "/rating",
                        icon: <MdRateReview />,
                    },
                    {
                        label: "Coupons",
                        key: "/coupon",
                        icon: <TagsOutlined />,
                    },
                    {
                        label: "Account Settings",
                        key: "/admin/account",
                        icon: <UserOutlined />,
                    },
                    
                ]}
            ></Menu>
        </div>
    );
}
export default SideMenu;
