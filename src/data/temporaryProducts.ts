import { Product } from "@/types/product";

type ProductSeed = readonly [title: string, price: number, detail: string];

const shoeSeeds = [
  ["Full-Grain Heritage Derby", 16800, "Smooth full-grain leather and a cushioned footbed make it a dependable office-to-evening choice."],
  ["Cap-Toe Oxford Classic", 19500, "A polished cap toe, leather lining, and neat lace-up profile bring a refined finish to formal outfits."],
  ["Brogue Wingtip Dress Shoe", 18900, "Perforated wingtip detailing and a durable stitched sole add character to this timeless dress shoe."],
  ["Penny Loafer in Dark Tan", 15200, "A supple leather upper and traditional saddle strap create an easy slip-on for smart casual days."],
  ["Double Monk-Strap Formal Shoe", 21000, "Two polished buckle straps and a sleek leather silhouette offer a modern alternative to lace-ups."],
  ["Plain-Toe Business Derby", 15900, "Minimal plain-toe styling pairs with a flexible sole for comfortable daily business wear."],
  ["Burnished Cognac Oxford", 21800, "Hand-burnished cognac leather gives this closed-lace Oxford a rich tone that develops character over time."],
  ["Black Calfskin Slip-On", 14500, "Soft calfskin, a low-profile shape, and a padded heel make this slip-on practical for long days."],
  ["Handcrafted Tassel Loafer", 17700, "Fine tassel details and a smooth leather finish bring classic polish to weekend and event outfits."],
  ["Suede-Panel Chelsea Boot", 22600, "Elastic side panels and a leather-lined foot make this ankle boot easy to wear with denim or tailoring."],
  ["Wholecut Leather Oxford", 24800, "Cut from a single piece of leather, this clean wholecut design keeps formal dressing understated."],
  ["Pebbled Leather Chukka Boot", 20500, "Pebbled leather and a supportive ankle-height cut give this chukka a rugged but smart appearance."],
  ["Comfort-Fit Office Loafer", 13900, "A flexible outsole and softly padded collar help keep this leather loafer comfortable from commute to desk."],
  ["Heritage Saddle Shoe", 18200, "Contrasting saddle detail and a sturdy leather construction recall a classic, easy-to-style design."],
  ["Formal Lace-Up Derby", 17100, "A rounded toe and clean open-lace front make this versatile Derby suitable for work and occasions."],
  ["Dark Brown Brogue Oxford", 19900, "Decorative brogue perforations meet a polished dark-brown finish for a distinctive formal look."],
  ["Minimal Leather Derby", 16400, "A clean leather upper and subtle stitching give this versatile Derby a refined finish."],
  ["Textured Monk-Strap Shoe", 19300, "Subtle grain texture and a single buckle offer a balanced mix of traditional craft and modern styling."],
  ["Goodyear-Welted Dress Shoe", 26500, "A leather welted construction and resilient outsole are designed for dependable wear and long-term care."],
  ["Tan Leather Driving Loafer", 14800, "A flexible driving sole and soft tan leather make this lightweight loafer ideal for everyday travel."],
  ["Wingtip Lace-Up Ankle Boot", 23200, "Wingtip perforations add heritage detail to a leather ankle boot with a supportive, gripped sole."],
  ["Executive Black Oxford", 22400, "A deep black finish, fine stitching, and a streamlined toe keep this Oxford ready for formal occasions."],
  ["Contrast-Sole Leather Derby", 17600, "A contrasting lightweight sole brings a contemporary edge to the classic leather Derby profile."],
  ["Hand-Finished Chelsea Boot", 23900, "A hand-finished leather upper and easy pull tabs make this versatile boot a polished wardrobe staple."],
  ["Soft-Lined Travel Loafer", 15800, "A cushioned insole and soft lining provide comfort in a compact slip-on built for busy travel days."],
  ["Double-Stitched Work Derby", 18400, "Reinforced stitching and a supportive outsole make this sturdy leather Derby suitable for regular wear."],
  ["Embossed Leather Brogue", 20200, "Fine embossed grain and classic brogue accents add depth without making this dress shoe difficult to style."],
  ["Lightweight Cap-Toe Oxford", 19200, "A lighter construction reduces bulk while retaining the clean cap-toe look of a formal Oxford."],
  ["Vintage-Inspired Chukka Boot", 21400, "A warm leather tone, simple eyelets, and an ankle-height cut bring a vintage feel to casual outfits."],
  ["Premium Leather Moccasin", 16100, "Hand-sewn moccasin detailing and a supple leather upper make this an easy option for relaxed weekends."],
] as const satisfies readonly ProductSeed[];

const menJacketSeeds = [
  ["Classic Black Leather Moto Jacket", 28900, "A clean moto cut, zip pockets, and a soft inner lining make this a versatile layer for cool evenings."],
  ["Olive Cotton Field Jacket", 17400, "Four practical pockets and a comfortable cotton shell give this field jacket everyday utility."],
  ["Navy Quilted Puffer Jacket", 21900, "Lightweight insulation and a secure front zip provide warmth without adding unnecessary bulk."],
  ["Charcoal Wool-Blend Bomber", 23600, "A wool-blend body and ribbed trims give this bomber a warm, structured finish for colder days."],
  ["Brown Suede Trucker Jacket", 32800, "Soft suede texture and a familiar trucker shape bring a premium finish to casual layering."],
  ["Sandstone Utility Jacket", 18200, "A neutral cotton shell, snap closures, and roomy pockets make this utility jacket easy to layer."],
  ["Midnight Waterproof Shell Jacket", 19800, "A water-resistant shell and adjustable hood add practical coverage for wet and windy commutes."],
  ["Heritage Indigo Denim Jacket", 16500, "Washed indigo denim, metal buttons, and classic chest pockets give this jacket lasting appeal."],
  ["Forest Canvas Harrington Jacket", 18700, "A durable canvas shell and neat stand collar make this Harrington a smart casual staple."],
  ["Rust Corduroy Overshirt Jacket", 15900, "Soft corduroy and a relaxed shirt-jacket cut work well over tees and lightweight knitwear."],
  ["Lightweight Packable Windbreaker", 12800, "A compact, wind-resistant layer with an adjustable hem for changing weather and travel."],
  ["Taupe Double-Breasted Jacket", 26400, "A tailored double-breasted front and smooth lining add a polished option for smart layering."],
  ["Black Insulated Hooded Jacket", 20500, "A warm padded body, attached hood, and zip hand pockets provide everyday cold-weather comfort."],
  ["Stone Zip-Front Harrington", 16900, "A simple zip front and clean collar keep this lightweight Harrington easy to pair with workwear."],
  ["Chocolate Leather Racer Jacket", 31200, "A streamlined racer silhouette and rich brown leather create a refined, low-key statement."],
  ["Blue Lightweight Bomber Jacket", 17600, "A smooth shell and ribbed cuffs make this blue bomber a comfortable transitional layer."],
  ["Grey Wool-Blend Peacoat Jacket", 29800, "A warm wool blend and button-front design bring classic structure to cooler-season outfits."],
  ["Khaki Multi-Pocket Field Coat", 19200, "A durable khaki shell and generous pocket layout make this practical for everyday outdoor wear."],
  ["Burgundy Varsity Jacket", 18400, "Contrast sleeves and ribbed trims give this varsity-inspired jacket a relaxed, sporty look."],
  ["Reversible Quilted Jacket", 22800, "Two wearable finishes in one lightweight quilted layer make packing and daily styling simple."],
  ["Navy Softshell Commuter Jacket", 20700, "A flexible softshell fabric and zipped pockets provide a comfortable layer for daily commutes."],
  ["Washed Indigo Trucker Jacket", 17200, "A mid-weight denim construction and classic trucker pockets offer easy year-round layering."],
  ["Camel Wool Car Jacket", 28600, "A warm camel wool blend and minimal button front create a versatile cold-weather outer layer."],
  ["Charcoal Fleece-Lined Parka", 24700, "A fleece-lined body and protective hood add warmth for brisk mornings and winter travel."],
  ["Cream Textured Knit Jacket", 16300, "A textured knit exterior and soft lining bring a comfortable, polished alternative to a sweatshirt."],
  ["Slate Packable Rain Jacket", 14200, "A lightweight water-shedding shell folds down neatly for travel and unpredictable showers."],
  ["Brown Waxed-Cotton Jacket", 25900, "A waxed cotton finish and reinforced seams create a durable layer with a heritage outdoor feel."],
  ["Minimal Stand-Collar Jacket", 17900, "A clean stand collar and low-profile pockets keep this lightweight jacket modern and understated."],
  ["Dark Olive Flight Jacket", 19900, "A flight-inspired cut, utility sleeve pocket, and comfortable lining make this an easy daily layer."],
  ["Tan Suede Bomber Jacket", 33600, "Soft tan suede and a structured bomber shape add a premium finish to simple casual outfits."],
] as const satisfies readonly ProductSeed[];

const womenJacketSeeds = [
  ["Tailored Camel City Jacket", 24600, "A warm camel tone and shaped lapels bring a polished finish to weekday and weekend outfits."],
  ["Cream Bouclé Cropped Jacket", 22800, "Textured bouclé and a neat cropped cut pair beautifully with high-rise trousers and dresses."],
  ["Black Leather Moto Jacket", 29400, "A fitted moto silhouette, secure zips, and soft lining create a confident all-season layer."],
  ["Navy Quilted Liner Jacket", 18800, "Light quilting and a softly shaped fit make this navy liner easy to layer through changing weather."],
  ["Rose Wool-Blend Short Jacket", 23500, "A soft rose shade and warm wool blend add a gentle color accent to cool-weather styling."],
  ["Black Belted Trench Jacket", 26700, "A removable waist belt and clean storm-flap detail give this lightweight trench a tailored shape."],
  ["Sage Utility Field Jacket", 17900, "A soft sage shell and useful pockets combine practical storage with relaxed everyday styling."],
  ["Cropped Indigo Denim Jacket", 15800, "Washed denim, metal buttons, and a cropped hem make this an easy layer over dresses or tees."],
  ["Oatmeal Tweed Jacket", 24900, "A subtle tweed weave and softly structured shoulders bring texture to smart casual outfits."],
  ["Burgundy Faux-Leather Biker", 19800, "A deep burgundy finish and asymmetric zip detail offer a rich alternative to classic black."],
  ["Ivory Teddy Fleece Jacket", 16900, "Plush fleece and a comfortable high collar add cozy warmth for relaxed winter days."],
  ["Olive Longline Puffer Jacket", 23800, "Light insulation, a protective hood, and a longer cut help keep out the chill."],
  ["Sand Suede Trucker Jacket", 30400, "Soft sand-colored suede and practical front pockets create an elevated casual layer."],
  ["Sky Blue Lightweight Bomber", 17400, "A smooth shell, ribbed cuffs, and fresh sky-blue color make this bomber an easy spring layer."],
  ["Charcoal Wrap-Front Jacket", 22500, "A clean wrap front and soft fabric give this charcoal jacket a relaxed yet refined profile."],
  ["Dusty Rose Quilted Jacket", 19400, "Fine diamond quilting and a muted rose tone deliver lightweight warmth with a feminine finish."],
  ["Cocoa Corduroy Jacket", 18100, "Soft cocoa corduroy and a relaxed shape add depth to simple denim and knitwear."],
  ["Beige Collarless Jacket", 20900, "A collarless neckline and understated buttons make this a versatile choice for office layering."],
  ["Forest Green Rain Jacket", 18300, "A water-resistant finish, adjustable hood, and practical pockets are ready for rainy-day errands."],
  ["Plum Velvet Evening Jacket", 22100, "A rich plum velvet texture and tailored lines add a distinctive layer for dinners and events."],
  ["Ecru Bouclé Button Jacket", 23200, "An ecru bouclé texture and polished buttons bring a soft, dressy finish to everyday looks."],
  ["Classic Black Tailored Jacket", 23900, "A versatile black shade and lightly structured fit make this jacket a reliable wardrobe essential."],
  ["Taupe Double-Face Wool Jacket", 28200, "A soft double-face wool blend and minimal seams create a warm, refined outer layer."],
  ["Terracotta Utility Jacket", 17600, "A warm terracotta shade, snap front, and roomy pockets bring color to casual layering."],
  ["Midnight Satin Bomber Jacket", 18700, "A smooth satin-like finish and ribbed trims add a subtle sheen to a relaxed bomber shape."],
  ["Soft Grey Hooded Puffer", 21600, "A light padded fill and adjustable hood provide warmth in a soft grey everyday layer."],
  ["Patterned Tweed Short Jacket", 25900, "A subtle woven pattern and cropped tailored shape create a polished layer for work or weekends."],
  ["Mocha Leather Zip Jacket", 31800, "A rich mocha leather finish and clean zip front make this a timeless statement layer."],
  ["Cream Cable-Knit Button Jacket", 16200, "A textured cable-knit exterior and button front offer a cozy alternative to a cardigan."],
  ["Emerald Quilted Field Jacket", 20500, "An emerald shade, lightweight quilting, and practical pockets make this a distinctive utility layer."],
] as const satisfies readonly ProductSeed[];

const shoeImages = [
  "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1603191659812-ee978eeeef76?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1625357165350-bdbcb6d7d524?auto=format&fit=crop&w=800&q=80",
] as const;

const menJacketImages = [
  "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1637739222211-dcb1c352a1d1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1574149895874-6bda366dd1c5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1715041346941-aafbf94beaeb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1641943632479-3798ef1e14c6?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1648978147703-589308311049?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1737017870829-82d641d9a31a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1584844308532-b318efe24f74?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1608976198709-5e70a09b9ff0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1787435906030-f52e34c2b440?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1649768722440-214c14158d65?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1731461038893-0ecd05a74e03?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1715608720717-ac3d1b638e44?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1548883354-a3fb8460973f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1578198576866-7e0ba6078128?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1772798921699-69445b09c598?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1644186847699-db6ef60688e0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1561599827-a16e883655b8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1791265893037-f4550b92c9a4?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1788909176149-3c31e90e0923?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1761064921602-887c8975cf3a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1555583743-991174c11425?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1619603364937-8d7af41ef206?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1769689388217-c3c8fec7099d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1644911300724-9e6d57f033ef?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545161481-0d0115ef26c4?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1719312817199-4d6b8fa0e316?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1614031679232-0dae776a72ee?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1629354113452-871f6aa61d39?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1617114919297-3c8ddb01f599?auto=format&fit=crop&w=800&q=80",
] as const;

const womenJacketImages = [
  "https://images.unsplash.com/photo-1632149877166-f75d49000351?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1621959245005-1157d0c7508e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80",
] as const;

function createCategoryProducts(
  category: string,
  idPrefix: string,
  seeds: readonly ProductSeed[],
  images: readonly string[],
  sizeOptions: readonly (readonly string[])[],
): Product[] {
  return seeds.map(([title, price, description], index) => ({
    id: `temp-${idPrefix}-${String(index + 1).padStart(2, "0")}`,
    title,
    price,
    description,
    category,
    image: { uri: images[index % images.length] },
    rating: Number((4.1 + (index % 9) * 0.1).toFixed(1)),
    ratingCount: 12 + ((index * 17) % 181),
    sizes: [...sizeOptions[index % sizeOptions.length]],
    stock: 5 + ((index * 11) % 43),
    featured: index % 5 === 0,
  }));
}

const shoeProducts = createCategoryProducts(
  "Men's Leather Shoes",
  "mens-leather-shoes",
  shoeSeeds,
  shoeImages,
  [
    ["39", "40", "41", "42", "43"],
    ["40", "41", "42", "43", "44"],
    ["41", "42", "43", "44", "45"],
  ],
);

const menJacketProducts = createCategoryProducts(
  "Men's Jackets",
  "mens-jackets",
  menJacketSeeds,
  menJacketImages,
  [
    ["S", "M", "L", "XL"],
    ["M", "L", "XL", "XXL"],
    ["S", "M", "L", "XL", "XXL"],
  ],
);

const womenJacketProducts = createCategoryProducts(
  "Women's Jackets",
  "womens-jackets",
  womenJacketSeeds,
  womenJacketImages,
  [
    ["XS", "S", "M", "L"],
    ["S", "M", "L", "XL"],
    ["XS", "S", "M", "L", "XL"],
  ],
);

export const TEMP_PRODUCTS: readonly Product[] = [
  ...shoeProducts,
  ...menJacketProducts,
  ...womenJacketProducts,
];

export const TEMP_PRODUCT_COUNTS = {
  "Men's Leather Shoes": shoeProducts.length,
  "Men's Jackets": menJacketProducts.length,
  "Women's Jackets": womenJacketProducts.length,
};

const productIds = new Set(TEMP_PRODUCTS.map(({ id }) => id));
if (
  Object.values(TEMP_PRODUCT_COUNTS).some((count) => count !== 30) ||
  TEMP_PRODUCTS.length !== 90 ||
  productIds.size !== 90
) {
  throw new Error("The temporary product catalog must contain 90 unique products, 30 per category.");
}
