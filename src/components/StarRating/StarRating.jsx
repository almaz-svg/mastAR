/* StarRating.jsx */
export default function StarRating({ rating, size = 14 }) {
  return (
    <span className="stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(rating) ? "star" : "star-empty"}>★</span>
      ))}
    </span>
  );
}
