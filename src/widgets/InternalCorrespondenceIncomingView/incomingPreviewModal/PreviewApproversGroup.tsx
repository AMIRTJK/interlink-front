import { PreviewApprover } from "./incomingPreviewModalModel";
import { PreviewApproverCard } from "./PreviewApproverCard";

interface IProps {
  title: string;
  approvers: PreviewApprover[];
  keyPrefix: string;
}

export const PreviewApproversGroup = ({ title, approvers, keyPrefix }: IProps) => (
  <div>
    <h4
      style={{
        fontSize: 10,
        fontWeight: 700,
        color: "var(--icvp-text-4)",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        margin: "0 0 8px 4px",
      }}
    >
      {title}
    </h4>
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {approvers.map((a, i) => (
        <PreviewApproverCard key={`${keyPrefix}-${i}`} approver={a} />
      ))}
    </div>
  </div>
);
