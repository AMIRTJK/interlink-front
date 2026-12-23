import { motion } from "framer-motion";
import {
	Phone,
	FileText,
	Building2,
	Briefcase,
	Calendar as CalendarIcon,
	Mail,
	MapPin,
} from "lucide-react";
import { ProfileAvatarCard } from "../../tabs/profileInfo/ProfileAvatarCard";
import { Card, InfoRow } from "../../tabs/profileInfo/ProfileInfoCards";
import { formatDate, orDash } from "../../tabs/profileInfo/profileInfoLib";
import type { IProfileInfoDesignProps } from "../common/model";

export const ProfileInfoBordered = ({
	userData,
	gradient,
	onEdit,
}: IProfileInfoDesignProps) => (
	<motion.div
		initial={{ opacity: 0 }}
		animate={{ opacity: 1 }}
		className="grid! grid-cols-1! lg:grid-cols-3! gap-6!"
	>
		<div className="lg:col-span-1!">
			<ProfileAvatarCard
				userData={userData}
				onEdit={onEdit}
				gradient={gradient}
			/>
		</div>

		<div className="lg:col-span-2! space-y-6!">
			<Card title="Личная информация">
				<InfoRow
					icon={<Mail size={16} />}
					label="Email"
					value={orDash(userData?.personal_email)}
				/>
				<InfoRow
					icon={<Phone size={16} />}
					label="Телефон"
					value={orDash(userData?.phone)}
				/>
				<InfoRow
					icon={<CalendarIcon size={16} />}
					label="Дата рождения"
					value={formatDate(
						userData?.birth_date || userData?.birthday,
					)}
				/>
				<InfoRow
					icon={<MapPin size={16} />}
					label="Адрес"
					value={orDash(userData?.address)}
				/>
				<InfoRow
					icon={<FileText size={16} />}
					label="ИНН"
					value={orDash(userData?.inn)}
				/>
			</Card>

			<Card title="Рабочие данные">
				<InfoRow
					icon={<Building2 size={16} />}
					label="Организация"
					value={orDash(userData?.organization?.name)}
				/>
				<InfoRow
					icon={<Briefcase size={16} />}
					label="Должность"
					value={orDash(userData?.position)}
				/>
				<InfoRow
					icon={<Mail size={16} />}
					label="Корпоративный Email"
					value={orDash(userData?.work_email)}
				/>
				<InfoRow
					icon={<Phone size={16} />}
					label="Корпоративный телефон"
					value={orDash(userData?.work_phone)}
				/>
			</Card>

			<Card title="Биография">
				<div className="col-span-full!">
					<p
						className={`text-sm! font-medium! leading-relaxed! whitespace-pre-line! ${
							!userData?.bio
								? "text-zinc-400! dark:text-zinc-500! italic!"
								: "text-zinc-800! dark:text-zinc-200!"
						}`}
					>
						{userData?.bio ? userData.bio : "Не указано"}
					</p>
				</div>
			</Card>
		</div>
	</motion.div>
);
