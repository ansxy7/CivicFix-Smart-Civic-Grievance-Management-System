export default function StatCard({ label, value, icon: Icon, tone = 'navy', helper }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon ? (
          <span className="stat-card__icon" aria-hidden="true">
            <Icon size={20} />
          </span>
        ) : null}
      </div>
      <div className="stat-card__value">{value}</div>
      {helper ? <p className="stat-card__helper">{helper}</p> : null}
    </article>
  );
}
