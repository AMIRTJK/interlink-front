import { AuthWelcome } from "@widgets/AuthWelcome";
import { PROFILE_WARMUP_IMPORTS } from "./lib/profileWarmup";

export const AuthWelcomePage = () => (
  <AuthWelcome warmupImports={PROFILE_WARMUP_IMPORTS} />
);
