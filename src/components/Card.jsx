import {
  MapPin,
  CalendarDays,
  Trash2,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";

export function RecentEventCard({ title, location, imageUrl }) {
  return (
    <div className="card">
      <ImageWithFallback
        src={imageUrl}
        alt={title}
        className="card-image"
        fallbackType="event"
      />
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <div className="card-location-container">
          <MapPin size={16} />
          <p className="card-location">{location}</p>
        </div>
      </div>
    </div>
  );
}

export default RecentEventCard;

export function BuySellCard({
  title,
  category,
  price,
  condition,
  seller,
  image,
  onBuy,
  isOwner = false,
  onRemove,
  isRemoving = false,
}) {
  return (
    <div className="buy-and-sell-card">
      <div className="buy-item-image">
        <p className="buy-item-category">{category}</p>
        <ImageWithFallback
          src={image}
          alt={title}
          loading="lazy"
          fallbackType="marketplace"
        />
      </div>
      <div className="buy-item-content">
        <div className="buy-item-header">
          <h4>
            <strong>{title}</strong>
          </h4>
          <p>
            <strong>₹{price}</strong>
          </p>
        </div>
        <div className="buy-item-body">
          <p>
            Seller: {seller}
            {condition ? (
              <span className="buy-item-condition">
                {" "}
                • Condition: {condition}
              </span>
            ) : null}
          </p>
        </div>
        <div className="buy-item-footer">
          {isOwner ? (
            <button
              type="button"
              className="owner-action"
              onClick={onRemove}
              disabled={isRemoving}
            >
              <Trash2 size={16} />
              {isRemoving ? "Removing..." : "Remove listing"}
            </button>
          ) : (
            <button type="button" onClick={onBuy}>Contact seller</button>
          )}
        </div>
      </div>
    </div>
  );
}

function formatCardDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function LostAndFoundCard({
  item,
  category,
  location,
  date,
  status,
  imageUrl,
  description,
}) {
  return (
    <div className="lost-and-found-card">
      <div className="lost-item-image">
        <ImageWithFallback
          src={imageUrl}
          alt={item}
          loading="lazy"
          fallbackType="lost-found"
        />
        <span
          className={`lost-and-found-status ${status === "Found" ? "found" : "lost"}`}
        >
          {status}
        </span>
        <span className="lost-and-found-category-badge">{category}</span>
      </div>
      <div className="lost-and-found-card-content">
        <h3 className="lost-and-found-card-title">{item}</h3>
        {description ? (
          <p className="lost-and-found-card-description">{description}</p>
        ) : null}
      </div>
      <div className="lost-and-found-card-footer">
        <span className="lost-and-found-locate">
          <MapPin size={15} />
          {location}
        </span>
        <span className="lost-and-found-date-time">
          <CalendarDays size={15} />
          {formatCardDate(date)}
        </span>
      </div>
    </div>
  );
}

export function SkillExchangeCard({
  imageUrl,
  person_name,
  skills,
  description,
  onConnect,
  isConnecting = false,
  isOwner = false,
  onRemove,
  isRemoving = false,
}) {
  return (
    <div className="skill-exchange-card">
      <div className="Skiller_name">
        {imageUrl ? (
          <ImageWithFallback
            src={imageUrl}
            alt={person_name}
            loading="lazy"
            fallbackType="skill"
          />
        ) : (
          <span className="avatar-fallback" aria-hidden="true">
            {person_name?.slice(0, 1)}
          </span>
        )}
      </div>
      <div className="Skillexchange_body">
        <div className="NameOfPerson">
          <h3>{person_name}</h3>
        </div>
        <div className="description">
          <p>{description}</p>
        </div>
      </div>
      <div className="skils">
        {skills.map((skill, index) => (
          <span key={index} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>
      <div className="connect_button">
        {isOwner ? (
          <button
            type="button"
            className="owner-action"
            onClick={onRemove}
            disabled={isRemoving}
          >
            <Trash2 size={16} />
            {isRemoving ? "Removing..." : "Remove your post"}
          </button>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting..." : "Connect Now"}
          </button>
        )}
      </div>
    </div>
  );
}
