import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";

/** Provides the centered page layout used by setup screens. */
export const SetupPage = styled("main")(({ theme }) => ({
  alignItems: "center",
  backgroundColor: theme.palette.grey[100],
  display: "flex",
  justifyContent: "center",
  minHeight: "100vh",
  padding: theme.spacing(4),
}));

/** Provides the elevated content surface used by setup screens. */
export const SetupCard = styled("section")(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(2),
  boxShadow: theme.shadows[3],
  maxWidth: 560,
  padding: theme.spacing(4),
  width: "100%",
}));

/** Provides the small product label above the setup heading. */
export const ProductEyebrow = styled(Typography)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontSize: theme.typography.pxToRem(12),
  fontWeight: 700,
  letterSpacing: "0.12em",
  marginBottom: theme.spacing(1.5),
}));

/** Provides consistent vertical spacing for setup forms. */
export const SetupForm = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(2),
}));
