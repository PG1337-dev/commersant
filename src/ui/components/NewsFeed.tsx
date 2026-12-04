import React from 'react';
import type { NewsItem } from '../../engine/types';
import { getDict, type Locale } from '../../i18n';

interface NewsFeedProps {
  news: NewsItem[];
  locale: Locale;
}

export const NewsFeed: React.FC<NewsFeedProps> = ({ news, locale }) => {
  const d = getDict(locale);
  return (
    <section className="dos-panel news-panel">
      <div className="dos-panel-header">
        <span>{d.newsHeader}</span>
        <span>{news.length}</span>
      </div>
      <div className="news-list">
        {news.map((item) => (
          <div key={item.id} className={`news-item ${item.tone}`}>
            <span className="news-date">[{item.dateStr}]</span>
            <span className={item.tone === 'insider' ? 'insider' : ''}>{item.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
