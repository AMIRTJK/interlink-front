import { Calendar, Mail, MapPin } from "lucide-react";
import { Contact } from "../../../model";
import { Translations } from "../../../lib/translations";

interface IProps {
  contact: Contact;
  t: Translations;
}

/** Контактные данные: почта, место, дата появления. */
export const ContactDetails = ({ contact, t }: IProps) => (
  <div className="px-5 py-3 space-y-3">
    {contact.email && (
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[var(--th-chip-bg)] text-[var(--th-text-faint)]"
        >
          <Mail className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <p
            className="text-[10px] uppercase tracking-wider text-[var(--th-text-faint)]"
          >
            {t.email}
          </p>
          <p
            className="text-xs font-medium truncate text-[var(--th-text-muted)]"
          >
            {contact.email}
          </p>
        </div>
      </div>
    )}
    {contact.location && (
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[var(--th-chip-bg)] text-[var(--th-text-faint)]"
        >
          <MapPin className="w-3.5 h-3.5" />
        </div>
        <div>
          <p
            className="text-[10px] uppercase tracking-wider text-[var(--th-text-faint)]"
          >
            {t.location}
          </p>
          <p
            className="text-xs font-medium text-[var(--th-text-muted)]"
          >
            {contact.location}
          </p>
        </div>
      </div>
    )}
    {contact.joined && (
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[var(--th-chip-bg)] text-[var(--th-text-faint)]"
        >
          <Calendar className="w-3.5 h-3.5" />
        </div>
        <div>
          <p
            className="text-[10px] uppercase tracking-wider text-[var(--th-text-faint)]"
          >
            {t.memberSince}
          </p>
          <p
            className="text-xs font-medium text-[var(--th-text-muted)]"
          >
            {contact.joined}
          </p>
        </div>
      </div>
    )}
  </div>
);
