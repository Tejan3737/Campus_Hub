import { useEffect, useMemo, useState } from "react";
import { BuySellCard } from "../../components/Card";
import { BuyAndSellModal } from "../../components/modal";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

export function BuyAndSell() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [items, setItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [removingItemId, setRemovingItemId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getMarketplaceItems()
      .then((rows) => {
        if (isMounted) setItems(rows);
      })
      .catch((error) => {
        if (isMounted) {
          setNotice(`Unable to load marketplace listings: ${error.message}`);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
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
  const pagination = usePagination(filteredItems, 8, activeCategory);

  const handleAddItem = async (newItem) => {
    try {
      const created = await api.createMarketplaceItem(newItem);
      setItems((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setNotice("Your listing has been published successfully.");
    } catch (error) {
      setNotice(`Unable to publish your listing: ${error.message}`);
    }
  };

  const handleBuy = async (item) => {
    if (item.isOwner) {
      setNotice("You cannot contact yourself about your own listing.");
      return;
    }

    try {
      await api.inquireMarketplaceItem(item.id);
      setNotice(`Your interest in ${item.title} has been sent to ${item.seller}.`);
    } catch (error) {
      setNotice(`Unable to contact the seller: ${error.message}`);
    }
  };

  const handleRemove = async (item) => {
    if (!item.isOwner || !window.confirm(`Remove "${item.title}" from the marketplace?`)) {
      return;
    }

    setRemovingItemId(item.id);
    try {
      await api.deleteMarketplaceItem(item.id);
      setItems((current) => current.filter((listing) => listing.id !== item.id));
      pagination.setPage(1);
      setNotice("Your listing has been removed.");
    } catch (error) {
      setNotice(`Unable to remove your listing: ${error.message}`);
    } finally {
      setRemovingItemId(null);
    }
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
      {isLoading ? (
        <SkeletonGrid count={6} className="buy-and-sell-grid" itemClassName="buy-and-sell-card" />
      ) : filteredItems.length === 0 ? (
          <p className="reg-empty">
            {items.length === 0
              ? "No listings yet. Add the first item to the marketplace."
              : "No listings match this category."}
          </p>
      ) : (
        <div className="buy-and-sell-grid">
          {pagination.pageItems.map((item) => (
          <BuySellCard
            key={item.id}
            title={item.title}
            category={item.category}
            price={item.price}
            condition={item.condition}
            seller={item.seller}
            image={item.image}
            isOwner={Boolean(item.isOwner)}
            onBuy={() => handleBuy(item)}
            onRemove={() => handleRemove(item)}
            isRemoving={removingItemId === item.id}
          />
          ))}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={filteredItems.length}
        />
      )}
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
