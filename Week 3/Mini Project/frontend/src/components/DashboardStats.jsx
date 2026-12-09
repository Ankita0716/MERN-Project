const DashboardStats = ({ stats }) => {
  const cards = [
    { label: 'Total Tasks', value: stats.total ?? 0, tone: 'neutral' },
    { label: 'Pending', value: stats.pending ?? 0, tone: 'pending' },
    { label: 'In Progress', value: stats.inProgress ?? 0, tone: 'progress' },
    { label: 'Completed', value: stats.completed ?? 0, tone: 'completed' },
  ];

  return (
    <section className="stats-row" aria-label="Task statistics">
      {cards.map((card) => (
        <div key={card.label} className={`metric-card metric-${card.tone}`}>
          <span className="metric-label">{card.label}</span>
          <strong className="metric-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
};

export default DashboardStats;
