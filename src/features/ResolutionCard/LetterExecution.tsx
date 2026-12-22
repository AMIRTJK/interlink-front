import React from 'react';
import { Image } from 'antd';
import { ILetterExecutionProps } from './model';
import { AttachmentItem } from './ui/AttachmentItem';
import { ExecutorCard } from './ui/ExecutorCard';
import { DigitalSignatureBox } from './ui/DigitalSignatureBox';
import { If } from '@shared/ui';
import tjkLog from '../../../public/images/tjk.jpg'
import './LetterExecution.css';

const withStableKeys = <T,>(items: T[], getBaseKey: (item: T) => string) => {
    const counts = new Map<string, number>();
    return items.map((item) => {
        const base = getBaseKey(item);
        const count = (counts.get(base) ?? 0) + 1;
        counts.set(base, count);
        return { key: count === 1 ? base : `${base}-${count}`, item };
    });
};

export const LetterExecution: React.FC<ILetterExecutionProps> = ({
    position = "ДОЛЖНОСТЬ ОТСУТСТВУЕТ",
    name = "ФИО ОТСУТСТВУЕТ",
    content = "Контент не передан",
    deadline = "00.00.0000",
    status = "Статус не определен",
    signature = {},
    footerName = "ФИО ОТСУТСТВУЕТ",
    footerDate = {
        day: "00",
        month: "Месяц",
        year: "0000"
    },
    attachments = [{}],
    executors = [{}],
    emblemUrl = tjkLog
}) => {
    const keyedAttachments = withStableKeys(
        attachments ?? [],
        (file) => file.url || file.name || "attachment",
    );
    const keyedExecutors = withStableKeys(
        executors ?? [],
        (executor) =>
            [executor.name, executor.position, executor.avatarUrl]
                .filter(Boolean)
                .join("|") || "executor",
    );

    return (
        <div className="letter-execution">
            <div className="letter-execution__header">
                <Image
                    width={50}
                    src={emblemUrl}
                    alt="Герб Республики Таджикистан"
                    preview={false}
                    className="letter-execution__emblem"
                />
            </div>
            <div className="letter-execution__position">{position}</div>
            <div className="letter-execution__name">{name}</div>
            <div className="letter-execution__content">{content}</div>
            <div className="letter-execution__meta">
                <div className="letter-execution__meta-item">До: <span>{deadline}</span></div>
                <div className="letter-execution__meta-item">Статус: <span>{status}</span></div>
            </div>
            <DigitalSignatureBox {...signature} />
            <div className="letter-execution__footer">
                <div className="letter-execution__footer-name">{footerName}</div>
                <div className="letter-execution__footer-date">
                    <span>«<span className="date-line">{footerDate?.day}</span>»</span>
                    <span className="date-line date-line--long">{footerDate?.month}</span>
                    <span><span className="date-line">{footerDate?.year}</span>с.</span>
                </div>
            </div>
            <If is={keyedAttachments.length > 0}>
                <div className="letter-execution__attachments">
                    {keyedAttachments.map(({ key, item }) => (
                        <AttachmentItem key={key} {...item} />
                    ))}
                </div>
            </If>
            <If is={keyedExecutors.length > 0}>
                <div className="letter-execution__executors">
                    {keyedExecutors.map(({ key, item }) => (
                        <ExecutorCard key={key} {...item} />
                    ))}
                </div>
            </If>
        </div>
    );
};
