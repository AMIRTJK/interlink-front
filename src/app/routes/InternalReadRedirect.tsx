import { Navigate, useParams } from "react-router-dom";
import { AppRoutes } from "@shared/config/AppRoutes";

/** Старые ссылки и QR-коды `internal/read/:id` ведут на просмотр входящего внутреннего письма. */
export const InternalReadRedirect = () => {
  const { id = "" } = useParams();

  return (
    <Navigate
      to={AppRoutes.INTERNAL_INCOMING_SHOW.replace(":id", id)}
      replace
    />
  );
};
