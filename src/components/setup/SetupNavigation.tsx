import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";

/** Describes the optional actions shown at the bottom of a setup step. */
interface SetupNavigationProps {
  onBack?: () => void;
  onSkip?: () => void;
  onContinue?: () => void;
  continueLabel: string;
  backLabel: string;
  continueType?: "button" | "submit";
  formId?: string;
}

/** Renders consistent bottom-right setup navigation controls. */
export function SetupNavigation({
  onBack,
  onSkip,
  onContinue,
  continueLabel,
  backLabel,
  continueType = "button",
  formId,
}: SetupNavigationProps) {
  if (!onBack && !onSkip && !onContinue && continueType !== "submit") {
    return null;
  }

  return (
    <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 3 }}>
      {onSkip && (
        <Button onClick={onSkip} variant="text">
          Skip for now
        </Button>
      )}
      {onBack && (
        <Button
          aria-label={backLabel}
          onClick={onBack}
          variant="outlined"
        >
          ←
        </Button>
      )}
      {(onContinue || continueType === "submit") && (
        <Button
          aria-label={continueLabel}
          form={formId}
          onClick={onContinue}
          type={continueType}
          variant="contained"
        >
          →
        </Button>
      )}
    </Stack>
  );
}
