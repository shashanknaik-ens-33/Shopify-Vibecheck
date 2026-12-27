import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { getCustomerRows } from "../utils/customers.server";
import VibecheckWorkspace from "../components/VibecheckWorkspace.jsx";

export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  return getCustomerRows(session?.shop ?? "");
}

export default function Customers() {
  const customerData = useLoaderData();
  return <VibecheckWorkspace initialView="customers" customerData={customerData} />;
}
