import { eq } from "drizzle-orm";
import { db } from "../index";
import {
  ceremonies,
  estimateItems,
  invoices,
  productCatalog,
} from "../schema";

export async function addEstimateItem(
  ceremonyId: number,
  productId: number,
  quantity: number,
) {
  return db.transaction(async (tx) => {
    const [funeral] = await tx
      .select({ id: ceremonies.id })
      .from(ceremonies)
      .where(eq(ceremonies.id, ceremonyId))
      .for("update");

    if (!funeral) {
      return { error: "Pogrzeb nie istnieje." };
    }

    const invoice = await tx.query.invoices.findFirst({
      where: eq(invoices.ceremonyId, ceremonyId),
      columns: { id: true },
    });

    if (invoice) {
      return {
        error: "Nie można zmieniać kosztorysu po dodaniu faktury.",
      };
    }

    const product = await tx.query.productCatalog.findFirst({
      where: eq(productCatalog.id, productId),
      columns: {
        id: true,
        defaultPrice: true,
      },
    });

    if (!product) {
      return { error: "Produkt lub usługa już nie istnieje." };
    }

    await tx.insert(estimateItems).values({
      ceremonyId,
      productId,
      quantity,
      purchasedPrice: product.defaultPrice,
    });

    return { error: null };
  });
}
