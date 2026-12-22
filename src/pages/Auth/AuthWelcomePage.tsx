import { AuthWelcome, type TWarmupImport } from "@widgets/AuthWelcome";

interface IProps {
  warmupImports: TWarmupImport[];
}

export const AuthWelcomePage = ({ warmupImports }: IProps) => (
  <AuthWelcome warmupImports={warmupImports} />
);
