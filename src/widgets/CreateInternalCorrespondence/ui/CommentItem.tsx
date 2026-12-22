import React, { useEffect, useState } from "react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import type { IInternalComment } from "../api/useCorrespondenceComments";
import {
  formatCommentDate,
  getCommentInitials,
  resolveCommentPhotoUrl,
} from "../lib/comments";

interface IProps {
  comment: IInternalComment;
  isOwn: boolean;
}

export const CommentItem = React.memo(({ comment, isOwn }: IProps) => {
  const authorName = comment.user?.full_name || "Пользователь";
  const photoUrl = resolveCommentPhotoUrl(
    comment.user?.photo_url,
    comment.user?.photo_path,
  );

  // Бэкенд отдаёт photo_url и для отсутствующих на диске файлов (404),
  // поэтому при ошибке загрузки показываем инициалы.
  const [isPhotoFailed, setIsPhotoFailed] = useState(false);
  useEffect(() => {
    setIsPhotoFailed(false);
  }, [photoUrl]);

  const hasPhoto = Boolean(photoUrl) && !isPhotoFailed;

  return (
    <div
      className={cn(
        "flex gap-2.5 items-start p-3 rounded-xl border transition-colors",
        isOwn
          ? "bg-th-accent-50/60 hover:bg-th-accent-50 border-th-accent-100 dark:bg-th-accent-900/35 dark:border-th-accent-800/50"
          : "bg-slate-50/70 hover:bg-slate-50 border-slate-100 dark:bg-th-base/70 dark:hover:bg-th-high dark:border-th-high",
      )}
    >
      <If is={hasPhoto}>
        <img
          src={photoUrl}
          alt={authorName}
          width={28}
          height={28}
          loading="lazy"
          decoding="async"
          onError={() => setIsPhotoFailed(true)}
          className="w-7 h-7 rounded-full object-cover flex-shrink-0 shadow-2xs mt-0.5"
        />
      </If>
      <If is={!hasPhoto}>
        <div
          className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 shadow-2xs mt-0.5 text-white",
            isOwn ? "bg-th-accent-600" : "bg-th-accent-600",
          )}
        >
          {getCommentInitials(authorName)}
        </div>
      </If>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="text-xs font-semibold text-slate-800 truncate dark:text-slate-100">
            {authorName}
          </span>
          <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
            {formatCommentDate(comment.created_at)}
          </span>
        </div>
        <If is={Boolean(comment.user?.position)}>
          <p className="text-[10px] text-slate-400 truncate mb-1">
            {comment.user?.position}
          </p>
        </If>
        <p className="text-xs text-slate-600 leading-relaxed break-words whitespace-pre-wrap dark:text-slate-300">
          {comment.text}
        </p>
      </div>
    </div>
  );
});

CommentItem.displayName = "CommentItem";
