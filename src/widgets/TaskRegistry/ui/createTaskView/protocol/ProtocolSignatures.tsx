import * as React from "react";
import type { Colleague } from "../../../model/types";
import { SignatureCard } from "./signatures/SignatureCard";

interface IProps {
	colleagues: Colleague[];
	chairmanColleague: Colleague | null;
	chairmanSigned: string | null;
	onChairmanSignedChange: (val: string | null) => void;
	onChairmanIdChange?: (id: string) => void;
	chairmanIds?: string[];
	onToggleChairman?: (id: string) => void;
	onRemoveChairman?: (id: string) => void;
	onChairmanSelectOpenChange?: (open: boolean) => void;
	secretaryColleague: Colleague | null;
	secretarySigned: string | null;
	onSecretarySignedChange: (val: string | null) => void;
	secretaryId: string;
	onSecretaryIdChange: (id: string) => void;
	secretaryIds?: string[];
	onToggleSecretary?: (id: string) => void;
	onRemoveSecretary?: (id: string) => void;
	secretaryAdding: boolean;
	onSecretaryAddingChange: (adding: boolean) => void;
	secretaryQuery: string;
	onSecretaryQueryChange: (val: string) => void;
	secretaryOpen: boolean;
	onSecretaryOpenChange: (open: boolean) => void;
	mode?: "create" | "edit" | "view";
}

export function ProtocolSignatures({
	colleagues,
	chairmanColleague,
	chairmanSigned,
	onChairmanSignedChange,
	onChairmanIdChange,
	chairmanIds = [],
	onToggleChairman,
	onRemoveChairman,
	onChairmanSelectOpenChange: _onChairmanSelectOpenChange,
	secretaryColleague: _secretaryColleague,
	secretarySigned,
	onSecretarySignedChange,
	secretaryId,
	onSecretaryIdChange,
	secretaryIds = [],
	onToggleSecretary,
	onRemoveSecretary,
	secretaryAdding,
	onSecretaryAddingChange,
	secretaryQuery,
	onSecretaryQueryChange,
	secretaryOpen,
	onSecretaryOpenChange,
	mode = "create",
}: IProps) {
	const isView = mode === "view";
	const chairmanRef = React.useRef<HTMLDivElement>(null);
	const secretaryRef = React.useRef<HTMLDivElement>(null);

	const [chairmanAdding, setChairmanAdding] = React.useState(false);
	const [chairmanQuery, setChairmanQuery] = React.useState("");
	const [chairmanOpen, setChairmanOpen] = React.useState(false);

	React.useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as Node;
			if (
				chairmanRef.current &&
				!chairmanRef.current.contains(target)
			) {
				setChairmanOpen(false);
			}
			if (
				secretaryRef.current &&
				!secretaryRef.current.contains(target)
			) {
				onSecretaryOpenChange(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [onSecretaryOpenChange]);

	const effectiveChairmanIds = React.useMemo(
		() =>
			chairmanIds.length > 0
				? chairmanIds
				: chairmanColleague
				? [chairmanColleague.id]
				: [],
		[chairmanIds, chairmanColleague],
	);

	const selectedChairmen = React.useMemo(() => {
		return effectiveChairmanIds
			.map((id) => colleagues.find((c) => c.id === id))
			.filter(Boolean) as Colleague[];
	}, [effectiveChairmanIds, colleagues]);

	const filteredChairmanOptions = colleagues.filter(
		(c) =>
			!effectiveChairmanIds.includes(c.id) &&
			(c.name.toLowerCase().includes(chairmanQuery.toLowerCase()) ||
				(c.role && c.role.toLowerCase().includes(chairmanQuery.toLowerCase()))),
	);

	const handleAddChairman = (colId: string) => {
		if (onToggleChairman) {
			onToggleChairman(colId);
		} else if (onChairmanIdChange) {
			onChairmanIdChange(colId);
		}
		setChairmanAdding(false);
		setChairmanQuery("");
		setChairmanOpen(false);
	};

	const handleRemoveChairman = (colId: string) => {
		if (onRemoveChairman) {
			onRemoveChairman(colId);
		} else if (onChairmanIdChange) {
			onChairmanIdChange("");
			onChairmanSignedChange(null);
		}
	};

	const effectiveSecretaryIds = React.useMemo(
		() =>
			secretaryIds.length > 0 ? secretaryIds : secretaryId ? [secretaryId] : [],
		[secretaryIds, secretaryId],
	);

	const selectedSecretaries = React.useMemo(() => {
		return effectiveSecretaryIds
			.map((id) => colleagues.find((c) => c.id === id))
			.filter(Boolean) as Colleague[];
	}, [effectiveSecretaryIds, colleagues]);

	const filteredSecretaryOptions = colleagues.filter(
		(c) =>
			!effectiveSecretaryIds.includes(c.id) &&
			(c.name.toLowerCase().includes(secretaryQuery.toLowerCase()) ||
				(c.role && c.role.toLowerCase().includes(secretaryQuery.toLowerCase()))),
	);

	const handleAddSecretary = (colId: string) => {
		if (onToggleSecretary) {
			onToggleSecretary(colId);
		} else {
			onSecretaryIdChange(colId);
		}
		onSecretaryAddingChange(false);
		onSecretaryQueryChange("");
		onSecretaryOpenChange(false);
	};

	const handleRemoveSecretary = (colId: string) => {
		if (onRemoveSecretary) {
			onRemoveSecretary(colId);
		} else {
			onSecretaryIdChange("");
			onSecretarySignedChange(null);
		}
	};

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
			{/* Card 3: ЭЦП Руководителя */}
			<SignatureCard
				title="ЭЦП Руководителя"
				label="ПРЕДСЕДАТЕЛЬ"
				emptyPlaceholder="Выберите председателя..."
				addMorePlaceholder="Добавить ещё руководителя..."
				addMoreLabel="Добавить ещё руководителя"
				signaturePlaceholder="ЭЦП ПРЕДСЕДАТЕЛЯ"
				containerRef={chairmanRef}
				selected={selectedChairmen}
				options={filteredChairmanOptions}
				signed={chairmanSigned}
				onSignedChange={onChairmanSignedChange}
				isView={isView}
				isAdding={chairmanAdding}
				onAddingChange={setChairmanAdding}
				query={chairmanQuery}
				onQueryChange={setChairmanQuery}
				isOpen={chairmanOpen}
				onOpenChange={setChairmanOpen}
				onAdd={handleAddChairman}
				onRemove={handleRemoveChairman}
			/>

			{/* Card 4: ЭЦП Секретаря */}
			<SignatureCard
				title="ЭЦП Секретаря"
				label="СЕКРЕТАРЬ"
				emptyPlaceholder="Выберите секретаря..."
				addMorePlaceholder="Добавить ещё секретаря..."
				addMoreLabel="Добавить ещё секретаря"
				signaturePlaceholder="ЭЦП СЕКРЕТАРЯ"
				containerRef={secretaryRef}
				selected={selectedSecretaries}
				options={filteredSecretaryOptions}
				signed={secretarySigned}
				onSignedChange={onSecretarySignedChange}
				isView={isView}
				isAdding={secretaryAdding}
				onAddingChange={onSecretaryAddingChange}
				query={secretaryQuery}
				onQueryChange={onSecretaryQueryChange}
				isOpen={secretaryOpen}
				onOpenChange={onSecretaryOpenChange}
				onAdd={handleAddSecretary}
				onRemove={handleRemoveSecretary}
			/>
		</div>
	);
}
