import productModel from "../models/product.model";

export async function stockOfVariant(productId, variantId) {
  const product = await productModel.findOne({
    _id: productId,
    "variants._id": variantId,
  });
  const stock = product.variants.find(
    (variant) => variant._Id.toString() === variantId,
  ).stock;

  return stock;
}
