import { db } from "../index";

export async function getProducts() {
  return db.query.productCatalog.findMany({
    columns: {
      id: true,
      name: true,
      defaultPrice: true,
    },
    orderBy: (products, { asc }) => [
      asc(products.name),
      asc(products.id),
    ],
  });
}
