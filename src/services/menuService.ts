import { supabase } from "./supabase";

export async function getMenuItems() {
  const { data, error } = await supabase
    .from("menu_items")
    .select(`
      id,
      name,
      description,
      price,
      image_url,
      is_available,
      is_popular,
      is_veg,
      prep_time,
      spice_level,
      calories,
      categories (
        name
      )
    `)
    .eq("is_available", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load menu:", error);
    throw error;
  }

  return (data ?? []).map((item) => {
    let imageUrl = "";

    if (item.image_url) {
      const parts = item.image_url.split("/");

      const bucket = parts[0];
      const filePath = parts.slice(1).join("/");

      const { data: publicUrlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      imageUrl = publicUrlData.publicUrl;
    }

    return {
      id: item.id,
      name: item.name,
      description: item.description ?? "",
      price: Number(item.price),

      category:
        Array.isArray(item.categories)
          ? item.categories[0]?.name ?? ""
          : item.categories?.name ?? "",

      image: imageUrl,

      available: item.is_available,
      isPopular: item.is_popular,
      isVeg: item.is_veg,

      prepTime: item.prep_time ?? "",
      spiceLevel: item.spice_level ?? "",
      calories: item.calories ?? "",
    };
  });
}