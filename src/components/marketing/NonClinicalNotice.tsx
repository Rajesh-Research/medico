import { Info } from "lucide-react";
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
    <Alert
      variant="default"
      className={`border-[#474B4F] bg-[#262A2E] ${className ?? ""}`}
    >
      <Info className="h-4 w-4 text-[#86C232]" />
      <AlertTitle className="text-sm font-bold text-[#FFFFFF]">
        Non-Clinical Educational Scope Notice
      </AlertTitle>
      <AlertDescription className="space-y-1.5 text-xs leading-relaxed text-[#D4D7D9] sm:text-sm">
        <p>{NON_CLINICAL_DISCLAIMER}</p>
        {includeSyntheticNotice ? <p>{SYNTHETIC_DATA_NOTICE}</p> : null}
      </AlertDescription>
    </Alert>
  );
}
