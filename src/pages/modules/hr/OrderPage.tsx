import { useParams } from "react-router-dom";
import { OrderView } from "@widgets/Hr";

export const HrOrderPage: React.FC = () => {
  const { orderKey = "" } = useParams();
  // key: другой приказ открывается заново, без текста и истории отмен предыдущего.
  return <OrderView key={orderKey} orderKey={orderKey} />;
};
