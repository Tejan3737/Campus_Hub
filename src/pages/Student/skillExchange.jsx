import { useEffect, useState } from "react";
import { SkillExchangeCard } from "../../components/Card";
import { SkillExchangeModal, SkillExchangeAddModal } from "../../components/modal";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

export function SkillExchange() {
  const [posts, setPosts] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [connectingPostId, setConnectingPostId] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const [removingPostId, setRemovingPostId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getSkillPosts()
      .then((rows) => {
        if (isMounted) setPosts(rows);
      })
      .catch((error) => {
        if (isMounted) {
          setNotice({
            type: "error",
            message: `Unable to load skill exchange posts: ${error.message}`,
          });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);
  const pagination = usePagination(posts, 6);

  const handleAddPost = async (newPost) => {
    setIsPosting(true);
    setNotice(null);
    try {
      const created = await api.createSkillPost(newPost);
      setPosts((prev) => [created, ...prev]);
      pagination.setPage(1);
      setIsAddModalOpen(false);
      setNotice({
        type: "success",
        message: "Your skill exchange post has been published successfully.",
      });
    } finally {
      setIsPosting(false);
    }
  };

  const handleConnect = async (item) => {
    if (item.isOwner) {
      setNotice({
        type: "error",
        message: "You cannot connect to your own skill exchange post.",
      });
      return;
    }

    setConnectingPostId(item.id);
    setNotice(null);
    try {
      const response = await api.connectSkillPost(item.id);
      setSelectedPerson({ ...item, contact: response.contact });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to send connection request: ${error.message}`,
      });
    } finally {
      setConnectingPostId(null);
    }
  };

  const handleRemovePost = async (item) => {
    if (!item.isOwner || !window.confirm("Remove your skill exchange post?")) {
      return;
    }

    setRemovingPostId(item.id);
    setNotice(null);
    try {
      await api.deleteSkillPost(item.id);
      setPosts((current) => current.filter((post) => post.id !== item.id));
      pagination.setPage(1);
      setNotice({ type: "success", message: "Your skill exchange post has been removed." });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to remove your skill post: ${error.message}`,
      });
    } finally {
      setRemovingPostId(null);
    }
  };

  return (
    <div className="skill-exchange-page-shell">
      {isLoading ? (
        <SkeletonGrid count={6} className="skill_exchange_page" itemClassName="skill-exchange-card" />
      ) : posts.length === 0 ? (
        <p className="reg-empty">
          No skill exchange posts yet. Share a skill to get started.
        </p>
      ) : (
        <div className="skill_exchange_page">
          {pagination.pageItems.map((item) => (
            <SkillExchangeCard
              key={item.id}
              imageUrl={item.imageUrl}
              person_name={item.person_name}
              skills={item.skills}
              description={item.description}
              isOwner={Boolean(item.isOwner)}
              onConnect={() => handleConnect(item)}
              isConnecting={connectingPostId === item.id}
              onRemove={() => handleRemovePost(item)}
              isRemoving={removingPostId === item.id}
            />
          ))}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={posts.length}
        />
      )}
      {notice && (
        <p
          className={`page-notice${notice.type === "error" ? " page-notice-error" : ""}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.message}
        </p>
      )}
      <button
        type="button"
        className="buy-fab"
        onClick={() => setIsAddModalOpen(true)}
        aria-label="Add a skill exchange post"
      >
        +
      </button>
      <SkillExchangeModal
        person={selectedPerson}
        isOpen={selectedPerson !== null}
        onClose={() => setSelectedPerson(null)}
      />
      <SkillExchangeAddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddSkill={handleAddPost}
        isSubmitting={isPosting}
      />
    </div>
  );
}

export default SkillExchange;
