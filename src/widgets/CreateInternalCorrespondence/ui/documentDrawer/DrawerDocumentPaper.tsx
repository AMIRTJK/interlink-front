import { motion } from "framer-motion";
import type { RegistryItem } from "../../types";
import { MOCK_CONTENT_LINES } from "../../lib/constants";
import {
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "../../lib/utils";
import { DSStamp } from "../DSStamp";

interface IProps {
  item: RegistryItem;
}

export const DrawerDocumentPaper = ({ item }: IProps) => (
  <motion.div
    initial={{ opacity: 0, y: 12, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.24, ease: "easeOut" }}
    className="ui-doc-paper ui-doc-paper--ink bg-white shadow-xl border border-slate-300/30 w-full max-w-[794px] min-h-[1000px]"
    style={{
      padding: "64px 72px 80px",
      fontFamily: "Times New Roman, serif",
      fontSize: 14,
      lineHeight: 2,
      color: "#1e293b",
      position: "relative",
    }}
  >
    <div className="mb-8">
      <div
        className="text-right mb-6"
        style={{ fontFamily: "Times New Roman, serif", fontSize: 13 }}
      >
        <p style={{ marginBottom: 2 }}>
          <strong>{item.sender}</strong>
        </p>
        <p style={{ color: "#64748b" }}>{item.date}</p>
        <p style={{ color: "#64748b" }}>№ {item.inboundNumber}</p>
      </div>
      <div className="text-center mb-8">
        <p
          className="font-bold text-lg"
          style={{
            fontFamily: "Times New Roman, serif",
            textDecoration: "underline",
            textUnderlineOffset: 4,
          }}
        >
          {item.subject}
        </p>
      </div>
    </div>
    <div
      style={{
        fontFamily: "Times New Roman, serif",
        fontSize: 14,
        lineHeight: 2,
      }}
    >
      {MOCK_CONTENT_LINES.map((line, i) =>
        line === "" ? (
          <div key={`line-${i}`} style={{ height: "0.5em" }} />
        ) : (
          <p
            key={`line-${i}`}
            style={{
              textIndent:
                line.startsWith("Ҳурматли") ||
                line.startsWith("Мо") ||
                line.startsWith("Дар") ||
                line.startsWith("Бо") ||
                line.startsWith("Вазорати")
                  ? "2em"
                  : 0,
              marginBottom: 0,
            }}
          >
            {line}
          </p>
        ),
      )}
    </div>
    <div
      className="mt-12"
      style={{ fontFamily: "Times New Roman, serif", fontSize: 14 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-bold">Вазири молия</p>
          <p style={{ color: "#64748b", marginTop: 32 }}>
            _____________________
          </p>
          <p style={{ fontSize: 12, color: "#94a3b8" }}>
            подпись / мӯҳр
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold">{item.sender}</p>
          <p style={{ color: "#64748b", marginTop: 4 }}>
            {item.date}
          </p>
        </div>
      </div>
    </div>
    <div style={{ marginTop: 48 }}>
      <DSStamp
        name={item.sender}
        certSerial={buildFallbackCertSerial(item.inboundNumber)}
        signedAt={formatDSStampDate(item.date)}
        validUntil={buildFallbackCertValidity(item.date)}
      />
    </div>
  </motion.div>
);
