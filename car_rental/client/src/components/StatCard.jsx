const StatCard = ({ value, label, detail }) => {
  return (
    <article className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
      <p>{detail}</p>
    </article>
  );
};

export default StatCard;
