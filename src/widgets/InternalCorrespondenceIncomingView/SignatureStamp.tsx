import {
  DSStampPreview,
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "@widgets/CreateInternalCorrespondence";

interface IProps {
  name: string;
  certSerial?: string | null;
  signedAt?: string | null;
  validUntil?: string | null;
  initials?: string;
  seed?: string | number;
}

// Визуальная ЭЦП с просмотром в полном размере — 1-в-1 с исходящим письмом.
// Раньше здесь лежала копия разметки, и правки расходились между экранами
// (z-index окна подписи чинили только тут), поэтому оставлен общий компонент.
export const SignatureStamp = ({
  name,
  certSerial,
  signedAt,
  validUntil,
  initials,
  seed,
}: IProps) => (
  <DSStampPreview
    name={name}
    certSerial={certSerial || buildFallbackCertSerial(initials, seed)}
    signedAt={formatDSStampDate(signedAt)}
    validUntil={validUntil || buildFallbackCertValidity(signedAt)}
  />
);
