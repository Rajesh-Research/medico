import { ShieldAlert } from "lucide-react";
import { NON_CLINICAL_DISCLAIMER, SYNTHETIC_DATA_NOTICE } from "@/data/catalog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface NonClinicalNoticeProps {
  includeSyntheticNotice?: boolean;
  className?: string;
}

export function NonClinicalNotice({
  includeSyntheticNotice = false,
  className,
}: NonClinicalNoticeProps) {
  return (
    <Alert variant="maroon" className={className}>
      <ShieldAlert className="h-5 w-5" />
      <AlertTitle className="text-[var(--brand-maroon)]">
        Non-Clinical Educational Scope Notice
      </AlertTitle>
      <AlertDescription className="space-y-2 text-slate-700">
        <p>{NON_CLINICAL_DISCLAIMER}</p>
        {includeSyntheticNotice ? <p>{SYNTHETIC_DATA_NOTICE}</p> : null}
      </AlertDescription>
    </Alert>
  );
}
