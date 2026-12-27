import VibecheckWorkspace from "../vibecheck/App.tsx";
import "../styles/vibecheck.css";
import "../styles/dashboard.css";

export default function VibecheckWorkspaceRoute({ customerData, initialView }) {
  return (
    <VibecheckWorkspace customerData={customerData} initialView={initialView} />
  );
}
