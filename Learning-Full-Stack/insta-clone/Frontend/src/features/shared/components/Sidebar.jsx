import { useState } from "react";
import { Home, Heart, PlusSquare, User, Menu } from "lucide-react";
import { useNavigate } from "react-router";

const Sidebar = () => {
  const navigate = useNavigate();

  const [activeItem, setActiveItem] = useState("Home");

  const menuItems = [
    { name: "Home", icon: <Home size={24} /> },
    { name: "Notifications", icon: <Heart size={24} />, hasDot: true },
    { name: "Create", icon: <PlusSquare size={24} /> },
    { name: "Profile", icon: <User size={24} /> },
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="logo-container">
          <span className="icon">💩</span>
          <span className="label">Instatown</span>
        </div>
        <nav>
          <ul className="menu-list">
            {menuItems.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => {
                    setActiveItem(item.name);
                    navigate(`/${item.name}`);
                  }}
                  className={`menu-item ${activeItem === item.name ? "active" : ""}`}
                >
                  <span className="icon">
                    {item.icon}
                    {item.hasDot && <span className="dot" />}
                  </span>
                  <span className="label">{item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="sidebar-bottom">
        <button className="menu-item">
          <span className="icon">
            <Menu size={24} />
          </span>
          <span className="label">More</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
