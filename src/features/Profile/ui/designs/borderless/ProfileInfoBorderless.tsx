import type { IProfileInfoDesignProps } from "../common/model";
import { ProfileClockBorderless } from "./ProfileClockBorderless";
import { ProfileDetailsBorderless } from "./ProfileDetailsBorderless";
import { ProfileIdentityBorderless } from "./ProfileIdentityBorderless";

/**
 * Раскладка зависит от ширины контейнера, а не окна: боковое меню забирает 256px.
 * На широком экране колонка фото фиксирована, как в макете: содержимое держится
 * левого края, а не собирается по центру.
 * Часы в разметке последние, чтобы на узком экране не отодвигать данные вниз.
 */
export const ProfileInfoBorderless = ({
  userData,
  gradient,
  onEdit,
}: IProfileInfoDesignProps) => (
  <div className="@container">
    <div className="grid grid-cols-1 gap-12 px-2 py-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @3xl:grid-rows-[auto_1fr] @[100rem]:grid-cols-[36rem_minmax(0,1fr)] @[100rem]:gap-x-16">
      <ProfileIdentityBorderless
        userData={userData}
        gradient={gradient}
        onEdit={onEdit}
      />
      <ProfileDetailsBorderless
        userData={userData}
        className="@3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1"
      />
      <ProfileClockBorderless />
    </div>
  </div>
);
