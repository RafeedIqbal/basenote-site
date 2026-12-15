"use client";

import { useState, type ReactNode } from "react";
import type { ArticleFilter } from "@/lib/article-list";
import common from "./SitePages.module.css";
import styles from "./ArticleSections.module.css";

type Props = {
  filters: { id: ArticleFilter; label: string }[];
  cards: { category: string; content: ReactNode }[];
};

export default function ArticleFilterList({ filters, cards }: Props) {
  const [active, setActive] = useState<ArticleFilter>("all");
  const shown = active === "all" ? cards : cards.filter(card => card.category === active);
  return (
    <>
      <div role="group" aria-label="Filter articles" className={styles.filters}>
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={active === id}
            disabled={id !== "all" && !cards.some(card => card.category === id)}
            onClick={() => setActive(id)}>
            {label}
          </button>
        ))}
      </div>
      <p role="status" className={shown.length ? common.srOnly : styles.empty}>
        {shown.length === 0 ? "No articles published yet." : `${shown.length} ${shown.length === 1 ? "article" : "articles"}`}
      </p>
      <div className={common.editorialGrid}>{shown.map(card => card.content)}</div>
    </>
  );
}
