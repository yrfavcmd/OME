/* OME — Atlas of textile cultures
 *
 * Each entry: people, country, region, language, a short everyday phrase with
 * its English meaning, a note on culture & traditions, the cloth, and a
 * design preset that opens the cloth's mood in the Studio.
 *
 * Phrases are common greetings. Spelling and tone marks vary by dialect —
 * native speakers, please open a pull request with corrections (CONTRIBUTING.md).
 *
 * Preset palette order: [ground, ink 1, ink 2, ink 3, ink 4]
 */
(function () {
  const AL = (window.AL = window.AL || {});

  AL.REGIONS = [
    { id: 'all', name: 'All' },
    { id: 'nigeria', name: 'Nigeria' },
    { id: 'west', name: 'West Africa' },
    { id: 'central', name: 'Central Africa' },
    { id: 'east', name: 'East Africa' },
    { id: 'southern', name: 'Southern Africa' },
    { id: 'north', name: 'North Africa' },
  ];

  AL.ATLAS = [
    // ───────────────────────── NIGERIA ─────────────────────────
    {
      id: 'tiv', people: 'Tiv', country: 'Nigeria', place: 'Benue, Nasarawa & Taraba', region: 'nigeria',
      language: 'Tiv', phrase: 'M sugh u', meaning: 'I greet you.',
      culture: 'One of Nigeria’s largest peoples, yet rarely in the spotlight. The Tiv trace their lineage to a single ancestor, Tiv, and are known for Kwagh-hir — a travelling theatre of puppets, masquerades and storytelling — and for the energetic Swange dance.',
      cloth: { name: 'A’nger', text: 'Bold black-and-white striped cloth that has become the emblem of Tiv identity. It is worn at weddings, festivals and burials, and gifted to honour guests.' },
      preset: { palette: ['#f2eee4', '#121212', '#3a3a3a', '#9a958a', '#121212'], motifs: ['stripes', 'ladder', 'checks'], layout: 'strip', cells: 6, scale: 92, stroke: 7, wobble: 1, texture: 30, alternate: false },
    },
    {
      id: 'efik', people: 'Efik & Ibibio', country: 'Nigeria', place: 'Cross River & Akwa Ibom', region: 'nigeria',
      language: 'Efik / Ibibio', phrase: 'Sosongo', meaning: 'Thank you.',
      culture: 'Coastal peoples of old Calabar, famed for their cuisine (edikang ikong, afang), the Ekpe “leopard” society that once governed trade and law, and the nkuho or “fattening room”, where a bride is rested, pampered and celebrated before marriage.',
      cloth: { name: 'Ukara', text: 'Indigo cloth patterned in white with Nsibidi — an indigenous system of graphic signs from the Cross River region. Ukara belongs to the Ekpe society and is often dyed for it by Igbo specialists. OME’s motifs are abstract; they do not copy Nsibidi signs, which carry society meanings.' },
      preset: { palette: ['#1a2149', '#ece4d2', '#6c7db6', '#c0432f', '#e0b54a'], motifs: ['eye', 'spiral', 'cross', 'sun', 'maze'], layout: 'grid', cells: 4, scale: 84, stroke: 5, wobble: 5, texture: 55, alternate: false },
    },
    {
      id: 'kalabari', people: 'Kalabari Ijaw', country: 'Nigeria', place: 'Rivers State, Niger Delta', region: 'nigeria',
      language: 'Ijaw (Izon shown; Kalabari is a related Ijaw language)', phrase: 'Doo', meaning: 'Hello / greetings.',
      culture: 'Fishing and trading city-states of the Niger Delta creeks. The Ekine (Sekiapu) society stages masquerades that honour water spirits, and family wealth is displayed through layered, carefully kept cloth collections.',
      cloth: { name: 'Pelete bite', text: '“Cut-thread cloth”: Kalabari women take imported Indian madras (injiri) and patiently cut and pull out threads to create entirely new patterns. Designs can be family heirlooms.' },
      preset: { palette: ['#7a1f2b', '#e9dcc3', '#1d1b2e', '#2e5e4e', '#d6a64b'], motifs: ['checks', 'stripes', 'cross', 'dots'], layout: 'mirror', cells: 4, scale: 90, stroke: 5, wobble: 2, texture: 35, alternate: true },
    },
    {
      id: 'edo', people: 'Edo (Bini)', country: 'Nigeria', place: 'Edo State', region: 'nigeria',
      language: 'Edo', phrase: 'Kóyo', meaning: 'Hello.',
      culture: 'Heirs of the ancient Kingdom of Benin, led by the Oba. Guilds of bronze casters still work on Igun Street, and the Igue festival renews the kingdom each year. Red and coral beads mark royalty and chiefly rank.',
      cloth: { name: 'Royal red cloth & coral', text: 'Red is the colour of the Oba’s court. Chiefs appear in red woven and appliquéd cloths with heavy coral-bead regalia; this preset borrows that red, coral and gold.' },
      preset: { palette: ['#5f0d18', '#e0603a', '#f2d7a6', '#1c1c1c', '#c99a3b'], motifs: ['scales', 'quatrefoil', 'diamond', 'sun'], layout: 'halfdrop', cells: 4, scale: 86, stroke: 5, wobble: 2, texture: 40, alternate: false },
    },
    {
      id: 'yoruba', people: 'Yoruba', country: 'Nigeria', place: 'South-West Nigeria, Benin & Togo', region: 'nigeria',
      language: 'Yorùbá', phrase: 'Ẹ kú àbọ̀', meaning: 'Welcome (to someone arriving).',
      culture: 'Towns are built around an Ọba’s palace and market. Respect is shown in greeting: men prostrate (dọ̀bálẹ̀) and women kneel (kúnlẹ̀) before elders. The Ọ̀ṣun-Òṣogbo festival draws pilgrims to a sacred grove every August.',
      cloth: { name: 'Adire', text: 'Indigo resist-dyed cloth from Abẹ́òkúta, Ìbàdàn and Òṣogbo — the namesake of this project. In adire ẹlẹ́kọ, cassava-starch paste is painted or stencilled on; in adire oníkò, the cloth is tied with raffia before dyeing.' },
      preset: { palette: ['#1d2759', '#e6e2d6', '#5f74b8', '#a9b9de', '#0e1436'], motifs: ['rings', 'leaf', 'dots', 'cross', 'comb'], layout: 'grid', cells: 4, scale: 86, stroke: 6, wobble: 4, texture: 45, alternate: false },
    },
    {
      id: 'igbo', people: 'Igbo', country: 'Nigeria', place: 'South-East Nigeria', region: 'nigeria',
      language: 'Igbo', phrase: 'Nnọọ', meaning: 'Welcome.',
      culture: 'Communities long governed by councils of elders and age grades. Guests are welcomed by breaking kola nut, and the Iri Ji (New Yam) festival gives thanks for the harvest before new yams may be eaten.',
      cloth: { name: 'Akwete', text: 'Woven by women in Akwete, Abia State, on wide upright looms. Supplementary-weft motifs float over the ground cloth in crisp geometric rows.' },
      preset: { palette: ['#f2e6cf', '#b3261e', '#1a1a1a', '#d9a441', '#2f6b3a'], motifs: ['diamond', 'triangles', 'zigzag', 'checks'], layout: 'mirror', cells: 4, scale: 88, stroke: 6, wobble: 1, texture: 30, alternate: false },
    },
    {
      id: 'hausa', people: 'Hausa', country: 'Nigeria', place: 'Northern Nigeria & Niger', region: 'nigeria',
      language: 'Hausa', phrase: 'Sannu da zuwa', meaning: 'Welcome (well done for coming).',
      culture: 'Ancient city-states such as Kano, Katsina and Zaria, each with an emir. At Sallah, the Durbar fills the streets with horsemen in quilted armour and embroidered robes.',
      cloth: { name: 'Kofar Mata indigo', text: 'Kano’s Kofar Mata dye pits have coloured cloth with indigo for centuries. Cloth is dyed deep, then beaten to a glossy sheen, and tailored into the embroidered babban riga.' },
      preset: { palette: ['#10142a', '#e9e4d8', '#3b4a8a', '#7d8fc9', '#c9a24a'], motifs: ['quatrefoil', 'maze', 'diamond', 'spiral'], layout: 'pinwheel', cells: 4, scale: 84, stroke: 5, wobble: 2, texture: 55, alternate: false },
    },

    // ───────────────────────── WEST AFRICA ─────────────────────────
    {
      id: 'asante', people: 'Asante (Akan)', country: 'Ghana', place: 'Ashanti Region', region: 'west',
      language: 'Twi', phrase: 'Akwaaba', meaning: 'Welcome.',
      culture: 'The Asante kingdom is held together by the Golden Stool, believed to hold the soul of the nation. The Akwasidae festival, every six weeks, honours the ancestors.',
      cloth: { name: 'Kente & Adinkra', text: 'Kente is woven in narrow strips on treadle looms at Bonwire, then sewn edge to edge; each pattern has a name. Adinkra cloth from Ntonso is stamped with carved calabash stamps.' },
      preset: { palette: ['#f2b705', '#1e7a3c', '#c1272d', '#111111', '#1d4e89'], motifs: ['checks', 'zigzag', 'ladder', 'triangles'], layout: 'strip', cells: 6, scale: 90, stroke: 6, wobble: 0, texture: 30, alternate: false },
    },
    {
      id: 'ewe', people: 'Ewe', country: 'Ghana & Togo', place: 'Volta Region & southern Togo', region: 'west',
      language: 'Eʋegbe (Ewe)', phrase: 'Woezɔ', meaning: 'Welcome.',
      culture: 'The Hogbetsotso festival re-enacts the Ewe escape from the walled city of Notsie in present-day Togo — elders walk backwards so their footprints could not be followed.',
      cloth: { name: 'Ewe kente', text: 'Woven around Agbozume and Kpetoe. Compared with Asante kente it often uses finer, earthier stripes and adds small pictorial motifs between the blocks.' },
      preset: { palette: ['#efe4cc', '#2b3a67', '#a0522d', '#3c6e47', '#1a1a1a'], motifs: ['ladder', 'triangles', 'eye', 'checks'], layout: 'strip', cells: 6, scale: 84, stroke: 5, wobble: 1, texture: 35, alternate: false },
    },
    {
      id: 'bamana', people: 'Bamana', country: 'Mali', place: 'Ségou & the Niger valley', region: 'west',
      language: 'Bamanankan (Bambara)', phrase: 'I ni ce', meaning: 'Hello (also: thank you).',
      culture: 'Griots (jeliw) keep history alive in song, including the epic of Sunjata. The Ciwara antelope headdress dance honours the farmer and the land.',
      cloth: { name: 'Bògòlanfini (mudcloth)', text: 'Cotton is soaked in a leaf bath, then painted with fermented river mud that reacts to leave dark grounds and pale lines. Patterns carry names and meanings.' },
      preset: { palette: ['#2a1e14', '#e8dcc2', '#a0673a', '#c9b48a', '#6b4a2e'], motifs: ['comb', 'dots', 'zigzag', 'cross', 'ladder'], layout: 'grid', cells: 5, scale: 82, stroke: 5, wobble: 6, texture: 55, alternate: false },
    },
    {
      id: 'fulani', people: 'Fulani (Fulɓe)', country: 'Mali, Niger, Nigeria & the Sahel', place: 'Across the Sahel', region: 'west',
      language: 'Fulfulde', phrase: 'Jam na?', meaning: 'Is there peace? (Reply: “Jam tan” — peace only.)',
      culture: 'Pastoral people spread across many countries, guided by pulaaku — a code of patience, self-control and dignity. The Wodaabe Gerewol gathering is famous for its dances and adornment.',
      cloth: { name: 'Arkilla kerka', text: 'Large wool blankets woven in Mali for Fulani weddings and hung as bed canopies. They are built from strips with dense geometric bands.' },
      preset: { palette: ['#f3ead8', '#b22222', '#1a1a1a', '#e0a526', '#3a5a8c'], motifs: ['triangles', 'diamond', 'checks', 'stepped'], layout: 'mirror', cells: 4, scale: 92, stroke: 6, wobble: 1, texture: 40, alternate: false },
    },
    {
      id: 'baule', people: 'Baoulé', country: 'Côte d’Ivoire', place: 'Central Côte d’Ivoire', region: 'west',
      language: 'Baoulé', phrase: 'Akwaba', meaning: 'Welcome.',
      culture: 'An Akan people whose origin story tells of Queen Abla Pokou leading her people west. Known for finely carved figures and the Goli mask performance.',
      cloth: { name: 'Baoulé ikat strip-cloth', text: 'Narrow cotton strips where warp threads are tie-dyed before weaving, so the pattern blurs softly when woven, in indigo and white.' },
      preset: { palette: ['#e9e2d0', '#1d2b55', '#5a6fa8', '#2a2a2a', '#b88a3d'], motifs: ['stripes', 'dots', 'diamond', 'ladder'], layout: 'strip', cells: 6, scale: 86, stroke: 5, wobble: 5, texture: 45, alternate: false },
    },
    {
      id: 'mossi', people: 'Mossi', country: 'Burkina Faso', place: 'Central plateau', region: 'west',
      language: 'Mooré', phrase: 'Barka', meaning: 'Thank you.',
      culture: 'The Mogho Naaba, king of the Mossi in Ouagadougou, still holds a weekly Friday ceremony at his palace.',
      cloth: { name: 'Faso Dan Fani', text: '“Woven cloth of the homeland”: strip-woven cotton promoted as a national cloth and worn proudly on public occasions.' },
      preset: { palette: ['#f4efe4', '#c0392b', '#1e8449', '#f1c40f', '#2c3e50'], motifs: ['stripes', 'checks', 'chevron'], layout: 'strip', cells: 6, scale: 88, stroke: 5, wobble: 0, texture: 25, alternate: false },
    },
    {
      id: 'wolof', people: 'Wolof', country: 'Senegal', place: 'Dakar & the Senegal basin', region: 'west',
      language: 'Wolof', phrase: 'Dalal ak jàmm', meaning: 'Welcome (be at home, in peace).',
      culture: 'Teranga — hospitality — is a point of national pride. Friends share attaya, green tea poured from height in three rounds.',
      cloth: { name: 'Thioup & bazin', text: 'Thioup is Senegalese tie-and-dip dyeing; bazin is damask that is dyed in bold colours, then beaten until it shines.' },
      preset: { palette: ['#f5e6c8', '#8e2c48', '#2e86ab', '#f18f01', '#4b2142'], motifs: ['dots', 'rings', 'sun', 'wave'], layout: 'halfdrop', cells: 4, scale: 86, stroke: 6, wobble: 6, texture: 50, alternate: false },
    },

    // ───────────────────────── CENTRAL AFRICA ─────────────────────────
    {
      id: 'bamileke', people: 'Bamiléké', country: 'Cameroon', place: 'Western Highlands (Grassfields)', region: 'central',
      language: 'Cameroonian Pidgin (Bamiléké communities speak Ghomálá’, Fe’fe’ and more)', phrase: 'How na?', meaning: 'How are you?',
      culture: 'Chiefdoms led by a Fon, with royal treasuries of beaded thrones and the beaded elephant mask worn at important festivals.',
      cloth: { name: 'Ndop', text: 'Royal indigo cloth with white patterns reserved by tight stitching before dyeing, historically dyed by specialists in northern Cameroon. It is hung around ceremonial spaces and worn by dignitaries.' },
      preset: { palette: ['#18204a', '#ece6d6', '#3e4f8c', '#8a9ad1', '#0b0f26'], motifs: ['diamond', 'cross', 'dots', 'maze', 'eye'], layout: 'pinwheel', cells: 4, scale: 82, stroke: 5, wobble: 4, texture: 55, alternate: false },
    },
    {
      id: 'kuba', people: 'Kuba', country: 'DR Congo', place: 'Kasaï', region: 'central',
      language: 'Lingala (a national language; the Kuba speak Bushong)', phrase: 'Mbote', meaning: 'Hello.',
      culture: 'The Kuba kingdom treasured design itself: status was shown through richly patterned dress, carved cups and boxes, and elaborate funeral displays.',
      cloth: { name: 'Kuba raffia cloth', text: 'Men weave raffia palm fibre; women embroider it with linear stitching and soft cut-pile “velvet”. Long dance skirts are built from many panels whose patterns deliberately shift and break.' },
      preset: { palette: ['#d9c29a', '#3b2416', '#8b4a2b', '#1a1a1a', '#b07b45'], motifs: ['maze', 'stepped', 'diamond', 'zigzag'], layout: 'mirror', cells: 4, scale: 92, stroke: 6, wobble: 3, texture: 50, alternate: false },
    },

    // ───────────────────────── EAST AFRICA ─────────────────────────
    {
      id: 'amhara', people: 'Amhara', country: 'Ethiopia', place: 'Ethiopian Highlands', region: 'east',
      language: 'Amharic', phrase: 'እንኳን ደህና መጡ (Inkwan dehna met’u)', meaning: 'Welcome.',
      culture: 'Coffee is roasted, ground and served in three rounds in the buna ceremony. Timkat (Epiphany) fills the streets with processions, and Amharic is written in the Ge’ez-derived script.',
      cloth: { name: 'Shamma & tibeb', text: 'Handwoven white cotton shawls (netela) and dresses edged with tibeb — bright woven borders of crosses, diamonds and zigzags.' },
      preset: { palette: ['#f6f1e7', '#1f6f5c', '#d4a017', '#b3261e', '#2a3d7a'], motifs: ['diamond', 'cross', 'triangles', 'zigzag'], layout: 'mirror', cells: 4, scale: 84, stroke: 5, wobble: 0, texture: 25, alternate: false },
    },
    {
      id: 'swahili', people: 'Swahili coast', country: 'Kenya & Tanzania', place: 'Lamu, Mombasa, Zanzibar', region: 'east',
      language: 'Kiswahili', phrase: 'Karibu', meaning: 'Welcome.',
      culture: 'Centuries of Indian Ocean trade shaped stone towns like Lamu and Zanzibar, carved wooden doors, and taarab music.',
      cloth: { name: 'Kanga', text: 'A printed cotton rectangle with a border, a central motif and a printed saying (jina) — worn in pairs and used to send messages.' },
      preset: { palette: ['#f8e16c', '#e4572e', '#17bebb', '#2e282a', '#76b041'], motifs: ['leaf', 'sun', 'scales', 'wave'], layout: 'halfdrop', cells: 4, scale: 86, stroke: 6, wobble: 2, texture: 25, alternate: false },
    },
    {
      id: 'maasai', people: 'Maasai', country: 'Kenya & Tanzania', place: 'Great Rift Valley', region: 'east',
      language: 'Maa', phrase: 'Sopa', meaning: 'Hello.',
      culture: 'Semi-nomadic herders for whom cattle are wealth. The Eunoto ceremony marks warriors becoming elders; the adumu is the famous jumping dance.',
      cloth: { name: 'Shúkà & beadwork', text: 'Red checked cloth wrapped around the body, paired with bead collars whose colours carry meanings.' },
      preset: { palette: ['#b3141c', '#1d3c8f', '#f2f2f2', '#0d0d0d', '#f0b429'], motifs: ['checks', 'stripes', 'dots', 'triangles'], layout: 'grid', cells: 4, scale: 94, stroke: 6, wobble: 0, texture: 30, alternate: false },
    },

    // ───────────────────────── SOUTHERN AFRICA ─────────────────────────
    {
      id: 'ndebele', people: 'Southern Ndebele', country: 'South Africa', place: 'Mpumalanga', region: 'southern',
      language: 'isiNdebele', phrase: 'Lotjhani', meaning: 'Hello.',
      culture: 'Women paint homesteads with bold, black-outlined geometric murals and craft beaded aprons and neck rings. The tradition is taught from mother to daughter.',
      cloth: { name: 'Murals & beadwork', text: 'Stepped forms, crisp outlines and saturated fills — a design language that moves from walls to beadwork to blankets.' },
      preset: { palette: ['#f4f4f0', '#111111', '#e63946', '#1d4ed8', '#f4c430'], motifs: ['stepped', 'diamond', 'cross', 'chevron'], layout: 'mirror', cells: 4, scale: 92, stroke: 6, wobble: 0, texture: 15, alternate: false },
    },
    {
      id: 'basotho', people: 'Basotho', country: 'Lesotho', place: 'Mountain kingdom', region: 'southern',
      language: 'Sesotho', phrase: 'Lumela', meaning: 'Hello.',
      culture: 'A mountain kingdom founded by Moshoeshoe I. The conical mokorotlo hat, shaped like Qiloane hill, is a national symbol.',
      cloth: { name: 'Basotho blanket & seshoeshoe', text: 'Wool blankets worn as cloaks in the cold highlands — patterns have names and mark life events. Seshoeshoe is indigo cloth printed with small white figures.' },
      preset: { palette: ['#263a63', '#e8d9b0', '#c0392b', '#f1c40f', '#1b2a49'], motifs: ['diamond', 'cross', 'leaf', 'maze'], layout: 'pinwheel', cells: 4, scale: 84, stroke: 6, wobble: 1, texture: 45, alternate: false },
    },
    {
      id: 'merina', people: 'Merina', country: 'Madagascar', place: 'Central Highlands', region: 'southern',
      language: 'Malagasy', phrase: 'Tonga soa', meaning: 'Welcome.',
      culture: 'Ancestors stay close: in famadihana, families rewrap their ancestors’ remains in fresh cloth and celebrate with music and dancing.',
      cloth: { name: 'Lamba', text: 'Wrapped cloths of cotton or silk worn by the living and used as shrouds for the ancestors. Patterned silk lamba come from the highlands.' },
      preset: { palette: ['#f2e2c4', '#8c1c13', '#2f2f2f', '#c9a227', '#5a7d4a'], motifs: ['diamond', 'stripes', 'triangles', 'dots'], layout: 'strip', cells: 6, scale: 84, stroke: 5, wobble: 1, texture: 35, alternate: false },
    },

    // ───────────────────────── NORTH AFRICA ─────────────────────────
    {
      id: 'amazigh', people: 'Amazigh (Berber)', country: 'Morocco & North Africa', place: 'Atlas Mountains', region: 'north',
      language: 'Tamazight', phrase: 'Azul (ⴰⵣⵓⵍ)', meaning: 'Hello.',
      culture: 'Yennayer, the Amazigh New Year, is celebrated in January. Tifinagh letters appear on signs and in art, and many weaving symbols echo older tattoo designs.',
      cloth: { name: 'Atlas wool rugs', text: 'Hand-knotted and flat-woven rugs made by women — some cream with dark lozenge lines, others in deep reds — each one a personal composition.' },
      preset: { palette: ['#efe8dc', '#2b2b2b', '#8a6d4f', '#c1440e', '#3d5a80'], motifs: ['diamond', 'zigzag', 'cross', 'triangles'], layout: 'mirror', cells: 4, scale: 94, stroke: 5, wobble: 3, texture: 40, alternate: false },
    },
  ];
})();
