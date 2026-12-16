-- supabase/seed.sql
-- Structural Baseline Seed for Srinivas Jewellery & Works
-- Safe idempotent seed for initial materials, categories, collections, attribute definitions,
-- homepage CMS sections (Sections 3-14), bilingual static pages, navigation, and singleton site_settings.

BEGIN;

-- 1. Baseline Local Media Placeholders (replaced by Cloudinary URLs in Phase 5)
INSERT INTO public.media_library (
  id, cloudinary_public_id, secure_url, resource_type, file_format, width, height, file_size_bytes,
  alt_text_en, alt_text_te, source_reference, usage_permission, is_ai_generated
) VALUES
  ('10000000-0000-4000-8000-000000000001', 'local/brand/logo-emblem', '/images/brand/logo-emblem.webp', 'image', 'webp', 512, 512, 32460, 'Srinivas Jewellery & Works Emblem', 'శ్రీనివాస జ్యూవెల్లరి & వర్క్స్ లోగో', 'owner_uploaded_logo', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000002', 'local/samples/gold-necklace', '/images/samples/gold-necklace.svg', 'image', 'svg', 800, 800, 4096, '22K (916) Gold Necklace Sample', '22K (916) బంగారు నెక్లెస్ నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000003', 'local/samples/gold-chain', '/images/samples/gold-chain.svg', 'image', 'svg', 800, 800, 4096, '22K (916) Gold Chain Sample', '22K (916) బంగారు గొలుసు నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000004', 'local/samples/gold-earrings', '/images/samples/gold-earrings.svg', 'image', 'svg', 800, 800, 4096, 'Gold Earrings Sample', 'బంగారు చెవిపోగుల నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000005', 'local/samples/diamond-ring', '/images/samples/diamond-ring.svg', 'image', 'svg', 800, 800, 4096, 'Diamond Ring Sample', 'వజ్రపు ఉంగరం నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000006', 'local/samples/gold-bangles', '/images/samples/gold-bangles.svg', 'image', 'svg', 800, 800, 4096, 'Gold Bangles Sample', 'బంగారు గాజుల నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000007', 'local/samples/silver-anklets', '/images/samples/silver-anklets.svg', 'image', 'svg', 800, 800, 4096, 'Silver Anklets Sample', 'వెండి పట్టీల నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000008', 'local/samples/gold-pendant', '/images/samples/gold-pendant.svg', 'image', 'svg', 800, 800, 4096, 'Gold Pendant Sample', 'బంగారు లాకెట్ నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000009', 'local/samples/gold-mangalsutra', '/images/samples/gold-mangalsutra.svg', 'image', 'svg', 800, 800, 4096, 'Mangalsutra Sample', 'మంగళసూత్రం నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000010', 'local/samples/gold-nosepin', '/images/samples/gold-nosepin.svg', 'image', 'svg', 800, 800, 4096, 'Nose Pin Sample', 'ముక్కుపుడక నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000011', 'local/samples/gold-bridal', '/images/samples/gold-bridal.svg', 'image', 'svg', 800, 800, 4096, 'Bridal Gold Set Sample', 'పెళ్లి బంగారు సెట్ నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000012', 'local/samples/silver-ornaments', '/images/samples/silver-ornaments.svg', 'image', 'svg', 800, 800, 4096, 'Silver Ornament Sample', 'వెండి ఆభరణం నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000013', 'local/samples/artificial-fashion', '/images/samples/artificial-fashion.svg', 'image', 'svg', 800, 800, 4096, 'Artificial Jewellery Sample', 'ఫ్యాషన్ ఆభరణం నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000014', 'local/samples/platinum-chain', '/images/samples/platinum-chain.svg', 'image', 'svg', 800, 800, 4096, 'Platinum Chain Sample', 'ప్లాటినం గొలుసు నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000015', 'local/samples/diamond-earrings', '/images/samples/diamond-earrings.svg', 'image', 'svg', 800, 800, 4096, 'Diamond Earrings Sample', 'వజ్రాల పోగులు నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000016', 'local/samples/diamond-necklace', '/images/samples/diamond-necklace.svg', 'image', 'svg', 800, 800, 4096, 'Diamond Necklace Sample', 'వజ్రాల నెక్లెస్ నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000017', 'local/samples/platinum-ring', '/images/samples/platinum-ring.svg', 'image', 'svg', 800, 800, 4096, 'Platinum Ring Sample', 'ప్లాటినం ఉంగరం నమూనా', 'phase2_svg_sample', 'owner_verified', false),
  ('10000000-0000-4000-8000-000000000018', 'local/samples/silver-bracelet', '/images/samples/silver-bracelet.svg', 'image', 'svg', 800, 800, 4096, 'Silver Bracelet Sample', 'వెండి బ్రేస్‌లెట్ నమూనా', 'phase2_svg_sample', 'owner_verified', false)
ON CONFLICT (id) DO NOTHING;

-- 2. Materials (5 initial types; owner-verified 22K (916) BIS Hallmark applied strictly to Gold)
INSERT INTO public.materials (id, slug, name_en, name_te, description_en, description_te, cover_media_id, display_order, is_active) VALUES
  ('20000000-0000-4000-8000-000000000001', 'gold', 'Gold', 'బంగారం', 'Traditional temple, bridal, and daily-wear 22K (916) BIS hallmarked gold craftsmanship.', 'సాంప్రదాయ టెంపుల్, పెళ్లి మరియు రోజువారీ 22K (916) BIS హాల్‌మార్క్ బంగారు ఆభరణాలు.', '10000000-0000-4000-8000-000000000002', 1, true),
  ('20000000-0000-4000-8000-000000000002', 'silver', 'Silver', 'వెండి', 'Pure sterling silver anklets, bracelets, and sacred pooja ornaments.', 'స్వచ్ఛమైన వెండి పట్టీలు, కంకణాలు మరియు పూజా సామాగ్రి.', '10000000-0000-4000-8000-000000000007', 2, true),
  ('20000000-0000-4000-8000-000000000003', 'platinum', 'Platinum', 'ప్లాటినం', 'Contemporary 950 platinum couple bands, chains, and minimalist silhouettes.', 'ఆధునిక 950 ప్లాటినం ఉంగరాలు, గొలుసులు మరియు సొగసైన డిజైన్లు.', '10000000-0000-4000-8000-000000000014', 3, true),
  ('20000000-0000-4000-8000-000000000004', 'diamond', 'Diamond', 'వజ్రాలు', 'Precision-cut natural diamond rings, studs, and bridal necklaces.', 'సోలిటైర్ ఉంగరాలు, స్టడ్స్ మరియు వజ్రాల హారాలు.', '10000000-0000-4000-8000-000000000005', 4, true),
  ('20000000-0000-4000-8000-000000000005', 'artificial', 'Artificial Jewellery', 'ఆర్టిఫిషియల్', 'Festive matte-finish fashion jewellery for celebrations and gifting.', 'పండుగలు మరియు వేడుకల కోసం ప్రత్యేకమైన ఫ్యాషన్ ఆభరణాలు.', '10000000-0000-4000-8000-000000000013', 5, true)
ON CONFLICT (slug) DO NOTHING;

-- 3. Categories (13 initial categories)
INSERT INTO public.categories (id, slug, name_en, name_te, description_en, description_te, image_media_id, display_order, is_active) VALUES
  ('30000000-0000-4000-8000-000000000001', 'necklaces', 'Necklaces', 'నెక్లెస్‌లు', 'Bridal harams, chokers, kasu malas, and temple necklaces.', 'పెళ్లి హారాలు, చోకర్లు మరియు టెంపుల్ నెక్లెస్‌లు.', '10000000-0000-4000-8000-000000000002', 1, true),
  ('30000000-0000-4000-8000-000000000002', 'chains', 'Chains', 'గొలుసులు', 'Daily wear rope, box, and curb chains.', 'రోజువారీ ధరించే బంగారు మరియు ప్లాటినం గొలుసులు.', '10000000-0000-4000-8000-000000000003', 2, true),
  ('30000000-0000-4000-8000-000000000003', 'earrings', 'Earrings', 'చెవిపోగులు', 'Jhumkas, chandbalis, diamond studs, and daily drops.', 'జుంకాలు, చాంద్‌బాలీలు మరియు వజ్రాల స్టడ్స్.', '10000000-0000-4000-8000-000000000004', 3, true),
  ('30000000-0000-4000-8000-000000000004', 'rings', 'Rings', 'ఉంగరాలు', 'Solitaire rings, platinum wedding bands, and traditional rings.', 'వజ్రపు ఉంగరాలు, ప్లాటినం బ్యాండ్‌లు మరియు సంప్రదాయ ఉంగరాలు.', '10000000-0000-4000-8000-000000000005', 4, true),
  ('30000000-0000-4000-8000-000000000005', 'bangles', 'Bangles', 'గాజులు', 'Carved antique kadas, bridal bangles, and modern sets.', 'నక్షి కడాలు, పెళ్లి గాజులు మరియు ఆధునిక సెట్‌లు.', '10000000-0000-4000-8000-000000000006', 5, true),
  ('30000000-0000-4000-8000-000000000006', 'bracelets', 'Bracelets', 'బ్రేస్‌లెట్లు', 'Delicate gold, diamond, silver, and platinum bracelets.', 'బంగారు, వజ్రపు, వెండి మరియు ప్లాటినం బ్రేస్‌లెట్లు.', '10000000-0000-4000-8000-000000000006', 6, true),
  ('30000000-0000-4000-8000-000000000007', 'anklets', 'Anklets', 'పట్టీలు', 'Handcrafted ghungroo payals and everyday silver anklets.', 'గజ్జెల పట్టీలు మరియు రోజువారీ వెండి పట్టీలు.', '10000000-0000-4000-8000-000000000007', 7, true),
  ('30000000-0000-4000-8000-000000000008', 'pendants', 'Pendants', 'లాకెట్లు', 'Devotional medallions, initials, and diamond lockets.', 'దైవ రూపు లాకెట్లు మరియు వజ్రాల పెండెంట్లు.', '10000000-0000-4000-8000-000000000008', 8, true),
  ('30000000-0000-4000-8000-000000000009', 'mangalsutras', 'Mangalsutras', 'మంగళసూత్రాలు', 'Traditional Telugu pustelu and contemporary mangalsutras.', 'సాంప్రదాయ తెలుగు పుస్తెల తాడు మరియు ఆధునిక మంగళసూత్రాలు.', '10000000-0000-4000-8000-000000000009', 9, true),
  ('30000000-0000-4000-8000-000000000010', 'nose-pins', 'Nose Pins', 'ముక్కు పుడకలు', 'Classic gold mukkupudaka and diamond nose studs.', 'సాంప్రదాయ ముక్కుపుడకలు మరియు వజ్రపు ముక్కు పిన్లు.', '10000000-0000-4000-8000-000000000010', 10, true),
  ('30000000-0000-4000-8000-000000000011', 'bridal-sets', 'Bridal Sets', 'బ్రైడల్ సెట్‌లు', 'Coordinated wedding suites crafted to order.', 'వివాహ వేడుకల కోసం పూర్తి ఆభరణాల సెట్‌లు.', '10000000-0000-4000-8000-000000000011', 11, true),
  ('30000000-0000-4000-8000-000000000012', 'silver-ornaments', 'Silver Ornaments', 'వెండి వస్తువులు', 'Pooja kalashams, deepams, and silver gift articles.', 'పూజా కలశాలు, దీపాలు మరియు వెండి బహుమతి వస్తువులు.', '10000000-0000-4000-8000-000000000012', 12, true),
  ('30000000-0000-4000-8000-000000000013', 'fashion-jewellery', 'Fashion Jewellery', 'ఫ్యాషన్ ఆభరణాలు', 'Lightweight kemp and kundan festive imitation pieces.', 'కెంపు మరియు కుందన్ ఫ్యాషన్ ఆభరణాలు.', '10000000-0000-4000-8000-000000000013', 13, true)
ON CONFLICT (slug) DO NOTHING;

-- 4. Collections (7 initial collections)
INSERT INTO public.collections (id, slug, name_en, name_te, description_en, description_te, banner_media_id, is_featured, display_order, status) VALUES
  ('40000000-0000-4000-8000-000000000001', 'bridal', 'Bridal', 'వధూవరుల కలెక్షన్', 'Heirloom wedding harams, vaddanams, and bridal suites.', 'వివాహ వేడుకల కోసం ప్రత్యేకమైన హారాలు మరియు పెళ్లి సెట్‌లు.', '10000000-0000-4000-8000-000000000011', true, 1, 'published'),
  ('40000000-0000-4000-8000-000000000002', 'traditional', 'Traditional', 'సాంప్రదాయం', 'Temple nakshi and Telangana heritage silhouettes.', 'టెంపుల్ నక్షి మరియు తెలంగాణ వారసత్వ కళాకృతులు.', '10000000-0000-4000-8000-000000000002', true, 2, 'published'),
  ('40000000-0000-4000-8000-000000000003', 'modern', 'Modern', 'ఆధునికం', 'Minimalist diamond and platinum creations.', 'సమకాలీన వజ్ర మరియు ప్లాటినం ఆభరణాల సేకరణ.', '10000000-0000-4000-8000-000000000014', true, 3, 'published'),
  ('40000000-0000-4000-8000-000000000004', 'daily-wear', 'Daily Wear', 'రోజువారీ', 'Comfortable lightweight gold, silver, and diamond staples.', 'రోజువారీ అలంకరణకు అనువైన తేలికపాటి ఆభరణాలు.', '10000000-0000-4000-8000-000000000003', false, 4, 'published'),
  ('40000000-0000-4000-8000-000000000005', 'festive', 'Festive', 'పండుగ ప్రత్యేకత', 'Radiant pieces crafted for Diwali, Dasara, and Ugadi.', 'దీపావళి, దసరా మరియు ఉగాది వేడుకల కోసం ప్రత్యేక డిజైన్లు.', '10000000-0000-4000-8000-000000000006', true, 5, 'published'),
  ('40000000-0000-4000-8000-000000000006', 'new-arrivals', 'New Arrivals', 'కొత్త డిజైన్లు', 'Recently unveiled showcase designs.', 'ఇటీవల రూపొందించిన సరికొత్త ఆభరణాలు.', '10000000-0000-4000-8000-000000000016', false, 6, 'published'),
  ('40000000-0000-4000-8000-000000000007', 'featured-collections', 'Featured Collections', 'ప్రత్యేక సేకరణ', 'Curated signature pieces from our Wanaparthy showroom.', 'మా వనపర్తి షోరూమ్ నుండి ప్రత్యేకంగా ఎంపిక చేసిన డిజైన్లు.', '10000000-0000-4000-8000-000000000004', false, 7, 'published')
ON CONFLICT (slug) DO NOTHING;

-- 5. Attribute Definitions (Dynamic Specifications)
INSERT INTO public.attribute_definitions (id, key, label_en, label_te, data_type, unit, is_filterable, display_order) VALUES
  ('50000000-0000-4000-8000-000000000001', 'karat', 'Karat', 'క్యారెట్', 'text', NULL, true, 1),
  ('50000000-0000-4000-8000-000000000002', 'purity', 'Purity', 'స్వచ్ఛత', 'text', NULL, true, 2),
  ('50000000-0000-4000-8000-000000000003', 'weight', 'Approx. Weight', 'సుమారు బరువు', 'number', 'g', true, 3),
  ('50000000-0000-4000-8000-000000000004', 'dimensions', 'Dimensions / Length', 'కొలతలు / పొడవు', 'text', NULL, false, 4),
  ('50000000-0000-4000-8000-000000000005', 'carat', 'Diamond Carat', 'వజ్రం క్యారెట్', 'number', 'ct', false, 5),
  ('50000000-0000-4000-8000-000000000006', 'clarity', 'Clarity / Colour', 'స్పష్టత / రంగు', 'text', NULL, false, 6),
  ('50000000-0000-4000-8000-000000000007', 'base_metal', 'Base Metal', 'మూల లోహం', 'text', NULL, false, 7),
  ('50000000-0000-4000-8000-000000000008', 'plating', 'Plating / Finish', 'ప్లేటింగ్ / ఫినిష్', 'text', NULL, false, 8),
  ('50000000-0000-4000-8000-000000000009', 'stone_note', 'Stone Details', 'రాళ్ల వివరాలు', 'text', NULL, false, 9),
  ('50000000-0000-4000-8000-000000000010', 'cut', 'Cut', 'కట్', 'text', NULL, false, 10),
  ('50000000-0000-4000-8000-000000000011', 'colour', 'Colour', 'రంగు', 'text', NULL, false, 11),
  ('50000000-0000-4000-8000-000000000012', 'material_composition', 'Composition', 'లోహ మిశ్రమం', 'text', NULL, false, 12),
  ('50000000-0000-4000-8000-000000000013', 'design_type', 'Design Type', 'డిజైన్ రకం', 'text', NULL, false, 13)
ON CONFLICT (key) DO NOTHING;

-- Bind core attributes to all categories cleanly
INSERT INTO public.category_attributes (category_id, attribute_id, is_required, display_order)
SELECT c.id, a.id, false, a.display_order
FROM public.categories c
CROSS JOIN public.attribute_definitions a
WHERE a.key IN ('karat', 'purity', 'weight', 'dimensions')
ON CONFLICT (category_id, attribute_id) DO NOTHING;

-- 6. Homepage Predefined CMS Sections (Sections 3–14)
INSERT INTO public.homepage_sections (section_key, section_type, title_en, title_te, subtitle_en, subtitle_te, display_order, is_enabled) VALUES
  ('hero', 'hero', 'Timeless Gold, Silver, Platinum & Diamond Creations', 'బంగారం, వెండి, ప్లాటినం మరియు వజ్రాభరణాలలో శాశ్వత నైపుణ్యం', 'Handcrafted traditional Telangana ornaments, custom gold and silver designs, and attentive jewellery services in Shankar Ganj, Wanaparthy.', 'శంకర్ గంజ్, వనపర్తిలో సాంప్రదాయ తెలంగాణ ఆభరణాలు, బంగారు మరియు వెండి డిజైన్లు మరియు ఆర్డర్ పై కస్టమ్ తయారీ.', 1, true),
  ('jewellery_types', 'jewellery_types', 'Shop by Jewellery Type', 'లోహం ప్రకారం ఆభరణాలు', 'Discover enduring purity across Gold, Silver, Platinum, Diamond, and Festive Artificial collections.', 'బంగారం, వెండి, ప్లాటినం, వజ్రాలు మరియు ఫ్యాషన్ ఆభరణాల సేకరణను పరిశీలించండి.', 2, true),
  ('categories_grid', 'categories_grid', 'Shop by Category', 'వర్గం ప్రకారం చూడండి', 'Browse heirloom harams, mangalsutras, bangles, anklets, and modern rings.', 'హారాలు, మంగళసూత్రాలు, గాజులు, వెండి పట్టీలు మరియు ఆధునిక ఉంగరాలు.', 3, true),
  ('new_arrivals', 'new_arrivals', 'New Arrivals', 'కొత్త డిజైన్లు', 'Recent showcase pieces crafted for weddings, festivals, and everyday wear.', 'వివాహాలు, పండుగలు మరియు రోజువారీ అలంకరణ కోసం తాజాగా సిద్ధమైన ఆభరణాలు.', 4, true),
  ('collections_showcase', 'collections_showcase', 'Featured Collections', 'ప్రత్యేక కలెక్షన్లు', 'Curated designs celebrating bridal grandeur, heritage temple craft, and modern elegance.', 'పెళ్లి శోభ, టెంపుల్ కళాకృతులు మరియు ఆధునిక డిజైన్ల కలయిక.', 5, true),
  ('promo_video', 'promo_video', 'The Art of Bespoke Crafting', 'నైపుణ్యం గల కస్టమ్ తయారీ కళ', 'Watch how traditional craftsmanship meets precision finishing.', 'సాంప్రదాయ చేతిపని మరియు ఆధునిక ఫినిషింగ్‌ను చూడండి.', 6, true),
  ('bestsellers', 'bestsellers', 'Bestselling Designs', 'అత్యధిక ఆదరణ పొందిన డిజైన్లు', 'Customer-favourite temple necklaces, diamond studs, and silver anklets.', 'కస్టమర్లు మెచ్చిన టెంపుల్ నెక్లెస్‌లు, వజ్రాల పోగులు మరియు వెండి పట్టీలు.', 7, true),
  ('services_highlight', 'services_highlight', 'Custom Jewellery & Repair Services', 'ఆర్డర్ పై తయారీ & మరమ్మత్తు సేవలు', 'Gold and silver ornaments made to order with attentive repair, polishing, and resizing.', 'మా వద్ద వెండి మరియు బంగారు ఆభరణాలు ఆర్డర్ పై తయారు చేయబడును మరియు మరమ్మత్తులు చేయబడును.', 8, true),
  ('about_teaser', 'about_teaser', 'A Legacy of Trust in Wanaparthy', 'వనపర్తిలో నమ్మకానికి చిరునామా', 'Led by Pro. Kalvakolu Srinivas Chari beside Sai Hospital in Shankar Ganj, Srinivas Jewellery & Works blends traditional Telugu goldsmithing with transparent craftsmanship.', 'శంకర్ గంజ్, సాయి హాస్పిటల్ ప్రక్కన ప్రొ॥ కల్వకోలు శ్రీనివాస్ చారి ఆధ్వర్యంలో సాంప్రదాయ తెలుగు స్వర్ణకళను పారదర్శక సేవలతో అందిస్తున్నాము.', 9, true),
  ('craftsmanship', 'craftsmanship', 'Purity, Craftsmanship & Care', 'స్వచ్ఛత, నైపుణ్యం & శ్రద్ధ', 'Built around honest weight guidance, intricate detailing, and personalized showroom consultation.', 'ఖచ్చితమైన బరువు వివరణ, సూక్ష్మ నగిషీ మరియు వ్యక్తిగత సలహాలతో కూడిన సేవ.', 10, true),
  ('reviews', 'reviews', 'Customer Appreciation', 'కస్టమర్ల అభిప్రాయాలు', 'Showroom client feedback and verified Google Reviews.', 'మా షోరూమ్ కస్టమర్ల అనుభవాలు మరియు అభిప్రాయాలు.', 11, true),
  ('store_location', 'store_location', 'Visit Our Wanaparthy Showroom', 'మా వనపర్తి షోరూమ్‌ను సందర్శించండి', 'Experience our collections in person beside Sai Hospital, Shankar Ganj.', 'సాయి హాస్పిటల్ ప్రక్కన, శంకర్ గంజ్‌లో మా ఆభరణాలను ప్రత్యక్షంగా చూడండి.', 12, true)
ON CONFLICT (section_key) DO NOTHING;

-- 7. Bilingual Static Pages
INSERT INTO public.pages (id, slug, status) VALUES
  ('60000000-0000-4000-8000-000000000001', 'about', 'published'),
  ('60000000-0000-4000-8000-000000000002', 'services', 'published'),
  ('60000000-0000-4000-8000-000000000003', 'contact', 'published'),
  ('60000000-0000-4000-8000-000000000004', 'privacy-policy', 'published'),
  ('60000000-0000-4000-8000-000000000005', 'terms', 'published')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.page_translations (page_id, locale, title, content_json, is_approved) VALUES
  ('60000000-0000-4000-8000-000000000001', 'en', 'About Srinivas Jewellery & Works', '{"intro":"Rooted in Wanaparthy, Telangana, Srinivas Jewellery & Works serves families with authentic gold, silver, diamond, platinum, and festive jewellery craftsmanship."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000001', 'te', 'శ్రీనివాస జ్యూవెల్లరి & వర్క్స్ గురించి', '{"intro":"వనపర్తి, తెలంగాణలో స్వచ్ఛమైన బంగారం, వెండి, వజ్రాలు, ప్లాటినం మరియు ఫ్యాషన్ ఆభరణాలను అందిస్తున్న నమ్మకమైన షోరూమ్."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000002', 'en', 'Custom Jewellery & Repair Services', '{"intro":"Custom 22K (916) BIS hallmarked gold jewellery, ceremonial silverware, repairs, resizing, and polishing in Wanaparthy."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000002', 'te', 'ఆర్డర్ పై తయారీ & మరమ్మత్తు సేవలు', '{"intro":"22K (916) BIS హాల్‌మార్క్ బంగారు ఆభరణాలు, వెండి వస్తువుల తయారీ, మరమ్మత్తులు మరియు పాలిషింగ్ సేవలు."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000003', 'en', 'Contact & Showroom Location', '{"intro":"Visit us in Shankar Ganj, Wanaparthy or reach us directly on WhatsApp and phone during business hours."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000003', 'te', 'సంప్రదింపు వివరాలు & షోరూమ్ చిరునామా', '{"intro":"శంకర్ గంజ్, వనపర్తిలోని మా షోరూమ్‌ను సందర్శించండి లేదా పనివేళల్లో ఫోన్ మరియు వాట్సాప్ ద్వారా సంప్రదించండి."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000004', 'en', 'Privacy Policy', '{"intro":"How Srinivas Jewellery & Works handles website browsing, local wishlist storage, WhatsApp enquiries, and analytics."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000004', 'te', 'గోప్యతా విధానం (Privacy Policy)', '{"intro":"బ్రౌజర్ విష్‌లిస్ట్ నిల్వ, వాట్సాప్ విచారణలు మరియు వెబ్‌సైట్ గోప్యతా వివరాలు."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000005', 'en', 'Terms & Conditions', '{"intro":"Catalogue usage terms, indicative metal rate disclosures, and WhatsApp enquiry guidelines."}'::jsonb, true),
  ('60000000-0000-4000-8000-000000000005', 'te', 'నియమ నిబంధనలు (Terms & Conditions)', '{"intro":"కేటలాగ్ వినియోగ నియమాలు, లోహపు ధరల సమాచారం మరియు విచారణ మార్గదర్శకాలు."}'::jsonb, true)
ON CONFLICT (page_id, locale) DO NOTHING;

-- 8. Navigation Items
INSERT INTO public.navigation_items (id, location, label_en, label_te, href, display_order, is_enabled) VALUES
  ('70000000-0000-4000-8000-000000000001', 'header', 'Home', 'హోమ్', '/', 1, true),
  ('70000000-0000-4000-8000-000000000002', 'header', 'Jewellery', 'ఆభరణాలు', '/jewellery', 2, true),
  ('70000000-0000-4000-8000-000000000003', 'header', 'Collections', 'కలెక్షన్లు', '/collections', 3, true),
  ('70000000-0000-4000-8000-000000000004', 'header', 'About Us', 'మా గురించి', '/about', 4, true),
  ('70000000-0000-4000-8000-000000000005', 'header', 'Services', 'సేవలు', '/services', 5, true),
  ('70000000-0000-4000-8000-000000000006', 'header', 'Contact Us', 'సంప్రదించండి', '/contact', 6, true),
  ('70000000-0000-4000-8000-000000000007', 'footer', 'Explore All Jewellery', 'అన్ని ఆభరణాలు చూడండి', '/jewellery', 1, true),
  ('70000000-0000-4000-8000-000000000008', 'footer', 'Collections', 'కలెక్షన్లు', '/collections', 2, true),
  ('70000000-0000-4000-8000-000000000009', 'footer', 'About Us', 'మా గురించి', '/about', 3, true),
  ('70000000-0000-4000-8000-000000000010', 'footer', 'Services', 'సేవలు', '/services', 4, true),
  ('70000000-0000-4000-8000-000000000011', 'footer', 'Contact Us', 'సంప్రదించండి', '/contact', 5, true),
  ('70000000-0000-4000-8000-000000000012', 'footer', 'Wishlist', 'విష్‌లిస్ట్', '/wishlist', 6, true)
ON CONFLICT (id) DO NOTHING;

-- 9. Singleton Site Settings (Srinivas Jewellery & Works)
INSERT INTO public.site_settings (
  id,
  business_name_en,
  business_name_te,
  logo_media_id,
  whatsapp_number,
  phone_display,
  address_en,
  address_te,
  business_hours_en,
  business_hours_te,
  google_maps_link,
  google_business_profile_url,
  floating_whatsapp_enabled,
  metal_rate_bar_enabled,
  default_seo_json
) VALUES (
  1,
  'Srinivas Jewellery & Works',
  'శ్రీనివాస జ్యూవెల్లరి & వర్క్స్',
  '10000000-0000-4000-8000-000000000001',
  '919603842224',
  '+91 99494 89374',
  'Beside Sai Hospital, Shankar Ganj, Wanaparthy, Telangana',
  'సాయి హాస్పిటల్ ప్రక్కన, శంకర్ గంజ్, వనపర్తి, తెలంగాణ',
  'Mon – Sun: 10:00 AM – 7:00 PM',
  'ప్రతి రోజు: ఉదయం 10:00 – సాయంత్రం 7:00',
  'https://maps.google.com/?q=Shankar+Ganj+Wanaparthy+Telangana',
  'https://maps.google.com/?q=Srinivas+Jewellery+Wanaparthy',
  true,
  true,
  '{
    "proprietorEn": "Pro. Kalvakolu Srinivas Chari",
    "proprietorTe": "ప్రొ॥ కల్వకోలు శ్రీనివాస్ చారి",
    "taglineEn": "Custom Gold & Silver Jewellery Crafted to Order",
    "taglineTe": "మా వద్ద బంగారం మరియు వెండి ఆభరణాలు ఆర్డర్ పై తయారు చేయబడును."
  }'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  business_name_en = EXCLUDED.business_name_en,
  business_name_te = EXCLUDED.business_name_te,
  default_seo_json = EXCLUDED.default_seo_json;

COMMIT;
