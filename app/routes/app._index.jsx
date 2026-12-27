import { authenticate } from "../shopify.server";
import { classifyProduct } from "../utils/product-classifier.server";
import { getRecentTryOnTimes } from "../utils/analytics.server";
import { getCustomerRows } from "../utils/customers.server";

const PRODUCTS_QUERY = `#graphql
  query VibecheckProducts($cursor: String) {
    products(first: 50, sortKey: TITLE, after: $cursor) {
      nodes {
        id
        title
        handle
        productType
        tags
        status
        featuredImage {
          url
          altText
        }
        metafields(first: 20) {
          nodes {
            namespace
            key
            value
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const MAX_PAGES = 5; // up to 250 products

export async function loader({ request }) {
  const { admin, session } = await authenticate.admin(request);
  const shop = session?.shop ?? "";
  const [recentTryOns, customerData] = await Promise.all([
    getRecentTryOnTimes(shop),
    getCustomerRows(shop),
  ]);

  try {
    const nodes = [];
    let cursor = null;
    let hasNextPage = true;
    let page = 0;

    while (hasNextPage && page < MAX_PAGES) {
      const response = await admin.graphql(PRODUCTS_QUERY, {
        variables: { cursor },
      });
      const result = await response.json();

      if (result.errors?.length) {
        return {
          products: [],
          truncated: false,
          shop,
          recentTryOns,
          customerData,
          error: result.errors.map((item) => item.message).join("; "),
        };
      }

      const connection = result.data?.products;
      nodes.push(...(connection?.nodes ?? []));
      hasNextPage = Boolean(connection?.pageInfo?.hasNextPage);
      cursor = connection?.pageInfo?.endCursor ?? null;
      page += 1;
    }

    const products = nodes.map((product) => ({
      ...product,
      ...classifyProduct(product),
    }));

    return { products, truncated: hasNextPage, error: null, shop, recentTryOns, customerData };
  } catch (error) {
    return {
      products: [],
      truncated: false,
      shop,
      recentTryOns,
      customerData,
      error:
        error instanceof Error
          ? error.message
          : "Unable to load Shopify products.",
    };
  }
}

const FILTERS = ["all", "live", "prototype", "soon", "unsupported"];

import VibecheckWorkspace from "../components/VibecheckWorkspace.jsx";
import { useLoaderData } from "react-router";

export default function Home() {
  const { customerData } = useLoaderData();
  return <VibecheckWorkspace customerData={customerData} />;
}
