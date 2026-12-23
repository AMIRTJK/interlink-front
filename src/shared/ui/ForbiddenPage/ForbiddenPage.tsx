import { Result, Button } from "antd";
import { Link } from "react-router-dom";
import { AppRoutes } from "@shared/config";
import { COMMON_TEXTS } from "@shared/config/texts";

export const ForbiddenPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-th-deep">
      <Result
        status="403"
        title="403"
        subTitle="У вас недостаточно прав для просмотра этой страницы."
        className="ui-glass bg-white dark:bg-th-raised rounded-2xl shadow-md px-8 py-12"
        extra={
          <Link to={AppRoutes.PROFILE}>
            <Button type="primary" size="large">
              {COMMON_TEXTS.toHome}
            </Button>
          </Link>
        }
      />
    </div>
  );
};
