import VibecheckWorkspace from "../vibecheck/App.tsx";
import "../styles/vibecheck.css";
import "../styles/dashboard.css";

export default function VibecheckWorkspaceRoute({ customerData }) {
  return <VibecheckWorkspace customerData={customerData} />;
}
