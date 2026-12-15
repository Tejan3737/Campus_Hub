/* eslint-disable react-hooks/set-state-in-effect -- form values reset when a dialog is opened. */
import { useEffect, useState } from "react";
import {
  Mail,
  Globe,
  CalendarDays,
  CircleCheck,
  Clock,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";

function formatEventDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function BuyAndSellModal({ isOpen, onClose, onAddItem, categories }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categories[0] || "Books");
  const [condition, setCondition] = useState("Good");
  const [image, setImage] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setTitle("");
    setPrice("");
    setCategory(categories[0] || "Books");
    setCondition("Good");
    setImage("");
    setFormError("");
  }, [isOpen, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAddItem({
      title: title.trim(),
      price: Number(price) || 0,
      category: category.trim(),
      condition: condition.trim(),
      image: image.trim(),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="buy-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Add a buy or sell item"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Add Item</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} onInvalid={() => setFormError("Please complete the required fields with valid information.") }>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="item-title">
                Title
              </label>
              <input
                id="item-title"
                className="modal-input"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Engineering Maths Book"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="item-price">
                Price (₹)
              </label>
              <input
                id="item-price"
                className="modal-input"
                type="number"
                min="0"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="e.g. 350"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="item-category">
                Category
              </label>
              <select
                id="item-category"
                className="modal-input"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="item-condition">
                Condition
              </label>
              <select
                id="item-condition"
                className="modal-input"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
              >
                {["New", "Like New", "Good", "Fair"].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="item-image">
                Image URL (optional)
              </label>
              <input
                id="item-image"
                className="modal-input"
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-submit">
              Add Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SkillExchangeModal({ person, isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !person) return null;

  const contact = person.contact || {};
  const linkedin = contact.linkedin;
  const linkedinUrl = linkedin
    ? `https://www.linkedin.com/in/${linkedin}`
    : "";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="buy-modal connect-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Contact ${contact.name || person.person_name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Connection request sent</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="connect-modal-body">
          <div className="connect-modal-icon">
            <Mail size={28} />
          </div>
          <p>
            A notification was sent to{" "}
            <strong>{contact.name || person.person_name}</strong>. Contact
            details from their account:
          </p>
          <p className="connect-modal-contact">
            <Mail size={16} />
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
          <p className="connect-modal-contact">
            <Phone size={16} />
            {contact.phone ? (
              <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            ) : (
              <span>No phone number is listed on the account.</span>
            )}
          </p>
          {linkedin ? (
            <p className="connect-modal-linkedin">
              <Globe size={16} />
              <span>
                You can also communicate on LinkedIn:{" "}
                <a href={linkedinUrl} target="_blank" rel="noreferrer">
                  {linkedin}
                </a>
              </span>
            </p>
          ) : null}
        </div>
        <div className="modal-actions">
          <button type="button" className="modal-submit" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function EventRegistrationModal({
  event,
  isOpen,
  onClose,
  onRegister,
  defaultName = "",
  defaultEmail = "",
}) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [rollNo, setRollNo] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setName(defaultName);
    setEmail(defaultEmail);
    setRollNo("");
    setNote("");
    setSubmitted(false);
    setFormError("");
  }, [isOpen, event, defaultName, defaultEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (keyEvent) => {
      if (keyEvent.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !event) return null;

  const handleSubmit = (formEvent) => {
    formEvent.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onRegister(event.id, {
      name: name.trim(),
      email: email.trim(),
      rollNo: rollNo.trim(),
      note: note.trim(),
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="buy-modal reg-modal"
          role="alertdialog"
          aria-modal="true"
          aria-label="Registration confirmed"
          onClick={(clickEvent) => clickEvent.stopPropagation()}
        >
          <div className="modal-header">
            <h2>Registration Confirmed</h2>
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <div className="reg-success">
            <div className="reg-success-icon">
              <CircleCheck size={34} />
            </div>
            <h3>You're registered!</h3>
            <p>
              Your spot for <strong>{event.title}</strong> is confirmed on{" "}
              <strong>{formatEventDate(event.date)}</strong>. A confirmation
              email has been sent to <strong>{email}</strong>.
            </p>
            <div className="reg-success-details">
              <span>
                <CalendarDays size={14} /> {formatEventDate(event.date)}
              </span>
              <span>
                <Clock size={14} /> {event.time}
              </span>
              <span>
                <MapPin size={14} /> {event.location}
              </span>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-submit" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="buy-modal reg-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Register for ${event.title}`}
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Register</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="reg-event-summary">
          <ImageWithFallback
            src={event.image}
            alt={event.title}
            fallbackType="event"
          />
          <div>
            <h3>{event.title}</h3>
            <p>
              <CalendarDays size={13} /> {formatEventDate(event.date)} ·{" "}
              {event.time}
            </p>
            <p>
              <MapPin size={13} /> {event.location}
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} onInvalid={() => setFormError("Please complete the required fields with valid information.") }>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                className="modal-input"
                type="text"
                value={name}
                onChange={(changeEvent) => setName(changeEvent.target.value)}
                placeholder="Your full name"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                className="modal-input"
                type="email"
                value={email}
                onChange={(changeEvent) => setEmail(changeEvent.target.value)}
                placeholder="you@campus.edu"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-roll">
                Roll Number{" "}
                <span className="reg-optional">(optional)</span>
              </label>
              <input
                id="reg-roll"
                className="modal-input"
                type="text"
                value={rollNo}
                onChange={(changeEvent) => setRollNo(changeEvent.target.value)}
                placeholder="e.g. 24BCS1234"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-note">
                Note{" "}
                <span className="reg-optional">(optional)</span>
              </label>
              <textarea
                id="reg-note"
                className="modal-input reg-textarea"
                value={note}
                onChange={(changeEvent) => setNote(changeEvent.target.value)}
                placeholder="Anything the organizers should know?"
                rows={3}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-submit">
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function LostAndFoundModal({
  isOpen,
  onClose,
  onAddItem,
  categories,
  isSubmitting = false,
}) {
  const [item, setItem] = useState("");
  const [category, setCategory] = useState(categories[0] || "");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setItem("");
    setCategory(categories[0] || "");
    setLocation("");
    setDate("");
    setDescription("");
    setImage("");
    setFormError("");
  }, [isOpen, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!item.trim() || !location.trim()) return;
    setFormError("");
    try {
      await onAddItem({
        item: item.trim(),
        category: category.trim(),
        location: location.trim(),
        date: date || new Date().toISOString().slice(0, 10),
        description: description.trim(),
        image: image.trim(),
      });
    } catch (error) {
      setFormError(error.message || "Unable to submit the report.");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="buy-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Report a missing item"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Report Item</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} onInvalid={() => setFormError("Please complete the required fields with valid information.") }>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="laf-item">
                Item
              </label>
              <input
                id="laf-item"
                className="modal-input"
                type="text"
                value={item}
                onChange={(event) => setItem(event.target.value)}
                placeholder="e.g. Black Wallet"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="laf-category">
                Category
              </label>
              <select
                id="laf-category"
                className="modal-input"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="laf-location">
                Location
              </label>
              <input
                id="laf-location"
                className="modal-input"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Library"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="laf-date">
                Date
              </label>
              <input
                id="laf-date"
                className="modal-input"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="laf-description">
                Description
              </label>
              <textarea
                id="laf-description"
                className="modal-input reg-textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="A few details to help identify the item"
                rows={3}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="laf-image">
                Image URL (optional)
              </label>
              <input
                id="laf-image"
                className="modal-input"
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Add Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SkillExchangeAddModal({
  isOpen,
  onClose,
  onAddSkill,
  isSubmitting = false,
}) {
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setSkills("");
    setDescription("");
    setImageUrl("");
    setFormError("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!skills.trim()) return;
    const skillList = skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    if (skillList.length === 0) {
      setFormError("Enter at least one skill.");
      return;
    }
    setFormError("");
    try {
      await onAddSkill({
        skills: skillList,
        description: description.trim(),
        imageUrl: imageUrl.trim(),
      });
    } catch (error) {
      setFormError(error.message || "Unable to publish your skill post.");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="buy-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Add a skill exchange post"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Add Skill Post</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} onInvalid={() => setFormError("Please complete the required fields with valid information.") }>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="se-skills">
                Skills
              </label>
              <input
                id="se-skills"
                className="modal-input"
                type="text"
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="e.g. Python, Django, SQL"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="se-desc">
                About the collaboration{" "}
                <span className="reg-optional">(optional)</span>
              </label>
              <textarea
                id="se-desc"
                className="modal-input reg-textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What would you like to learn or work on together?"
                rows={2}
                maxLength={255}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="se-image">
                Image URL{" "}
                <span className="reg-optional">(optional)</span>
              </label>
              <input
                id="se-image"
                className="modal-input"
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://..."
                maxLength={600}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-submit" disabled={isSubmitting}>
              {isSubmitting ? "Publishing..." : "Add Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
