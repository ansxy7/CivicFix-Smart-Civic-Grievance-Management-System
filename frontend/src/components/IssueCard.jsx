import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, MapPin, Tag } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatShortDate } from '../constants/issues';

export default function IssueCard({ issue, linkTo }) {
  return (
    <article className="card issue-card">
      <div className="issue-card__body">
        <div className="issue-card__header">
          <span className="issue-category-tag">
            <Tag size={13} aria-hidden="true" />
            {issue.category}
          </span>
          <StatusBadge status={issue.status} />
        </div>

        <h3 className="issue-card__title">{issue.title}</h3>
        <p className="issue-card__desc">{issue.description}</p>

        <div className="issue-card__meta">
          <span>
            <MapPin size={14} aria-hidden="true" />
            {issue.location}
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            {formatShortDate(issue.createdAt)}
          </span>
        </div>
      </div>

      {issue.imageUrl ? (
        <div className="issue-card__thumb">
          <img src={issue.imageUrl} alt={issue.title} loading="lazy" />
        </div>
      ) : null}

      <div className="issue-card__footer">
        <span className="issue-card__updates-count">
          {issue.statusHistory?.length || 1} status update{(issue.statusHistory?.length || 1) === 1 ? '' : 's'}
        </span>
        <Link to={linkTo || `/issues/${issue._id}`} className="issue-card__link">
          <span>View &amp; Track</span>
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
