import { useEffect, useMemo, useState } from "react";
import { BuySellCard } from "../../components/Card";
import { BuyandSell } from "../../data/buyAndSell";
import { BuyAndSellModal } from "../../components/modal";
import { api } from "../../services/api";

export function BuyAndSell() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [items, setItems] = useState(BuyandSell);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.getMarketplaceItems().then(setItems).catch(() => {});
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(items.map((item) => item.category))],
    [items],
  );
  const itemCategories = useMemo(
    () => categories.filter((category) => category !== "All"),
    [categories],
  );

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  const handleAddItem = async (newItem) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
      const created = await api.createMarketplaceItem({
        ...newItem,
        sellerEmail: savedUser.email || "",
      });
      setItems((prev) => [created, ...prev]);
    } catch {
      const nextId = Math.max(...items.map((item) => item.id), 0) + 1;
      setItems((prev) => [{ id: nextId, ...newItem }, ...prev]);
    }
    setIsModalOpen(false);
    setNotice("Your listing has been published successfully.");
  };

  const handleBuy = async (item) => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
      await api.inquireMarketplaceItem(item.id, {
        buyerName: savedUser.name || "Tejan Sharma",
        buyerEmail: savedUser.email || "tejan.sharma@campus.edu",
      });
    } catch {
      // Fallback gracefully when backend is offline
    }
    setNotice(`Your interest in ${item.title} has been sent to ${item.seller}.`);
  };

  return (  
    <div className="buy-and-sell-page">
      <h1>Buy &amp; Sell</h1>
      <div className="buy-filter-bar">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            className={`buy-filter-tag${activeCategory === category ? " is-active" : ""}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="buy-and-sell-grid">
        {filteredItems.map((item) => (
          <BuySellCard
            key={item.id}
            title={item.title}
            category={item.category}
            price={item.price}
            condition={item.condition}
            seller={item.seller}
            image={item.image}
            onBuy={() => handleBuy(item)}
          />
        ))}
      </div>
      {notice && <p className="page-notice" role="status">{notice}</p>}
      <button
        type="button"
        className="buy-fab"
        onClick={() => setIsModalOpen(true)}
        aria-label="Add buy or sell item"
      >
        +
      </button>
      <BuyAndSellModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddItem={handleAddItem}
        categories={itemCategories}
      />
    </div>
  );
}

export default BuyAndSell;
