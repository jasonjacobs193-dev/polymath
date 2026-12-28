/* Places to find on the map.
   One place per line:  code | name; other accepted names | capital; other accepted names | why it is worth remembering
   Codes are Natural Earth's three-letter codes (countries), postal codes (US states) or layer names (physical features).
   view = [west, south, east, north] in degrees.
   ask = { code: [its own question about the capital, the right answer, other accepted names] }, for countries with several capitals or a disputed one. The right answer is the first capital of the row.
   say = { code: the place as it stands in a sentence }, where PM.the in app/core.js would not get it right: 'the state of Georgia' */
(function () {
  const add = PM.addPlaces;

  /* ---------- Europe ---------- */
  add({ id: 'nordic', name: 'Nordic and Baltic Europe', topic: 'geo-europe', layer: 'countries', view: [-25, 53, 33, 71.5], rows: `
ISL|Iceland|Reykjavík|Sits astride the Mid-Atlantic Ridge, so it is slowly being pulled apart, and heated from below.
NOR|Norway|Oslo|Its fjords are glacial valleys flooded by the sea; warm Atlantic water keeps its ports ice-free.
SWE|Sweden|Stockholm|Still rising out of the sea, rebounding from the weight of ice that melted about 10,000 years ago. Geologists call it **post-glacial rebound**.
FIN|Finland|Helsinki|Its language is not Scandinavian: Finnish is related to Estonian and, distantly, to Hungarian.
DNK|Denmark|Copenhagen; København|Guards the straits between the Baltic and the North Sea, and for four centuries charged ships a toll to pass, the **Sound Dues** (until 1857).
EST|Estonia|Tallinn|The northernmost Baltic state, and closer to Finland than to its Baltic neighbors in language.
LVA|Latvia|Riga|The middle Baltic state; Riga grew rich as a Hanseatic trading port.
LTU|Lithuania|Vilnius|In union with Poland, it was once part of one of the largest states in Europe, the **Polish-Lithuanian Commonwealth**.` });

  add({ id: 'west-europe', name: 'Western Europe', topic: 'geo-europe', layer: 'countries', view: [-11, 42, 18, 59.5], rows: `
GBR|United Kingdom; Britain; Great Britain; UK|London|An island power: the Channel is only about 33 km (21 miles) wide at its narrowest, and in 1940, with the Royal Air Force winning the **Battle of Britain**, that was enough.
IRL|Ireland; Republic of Ireland|Dublin|The island’s population is still below its 1840s peak, before the Great Famine.
FRA|France|Paris|Its longest land border is not in Europe. It is with Brazil, through French Guiana. Suriname claims the southwest corner of French Guiana.
BEL|Belgium|Brussels; Bruxelles|Between bigger powers, and fought over for centuries: Waterloo, Ypres and the wooded hills of the Ardennes are all here.
NLD|Netherlands; The Netherlands; Holland|Amsterdam|About a quarter of the land lies below sea level, kept dry by dikes and pumps. Such drained land is called a **polder**. The government sits in The Hague.
LUX|Luxembourg|Luxembourg; Luxembourg City|The world’s only remaining grand duchy, wedged between France, Germany and Belgium.
DEU|Germany|Berlin|Borders nine countries, and became a single state only in 1871, under **Otto von Bismarck**.
CHE|Switzerland|Bern; Berne|The Rhine and the Rhône both rise in its Alps, then flow to different seas.
AUT|Austria|Vienna; Wien|Vienna looks oversized for the country because it was built to run an empire, that of the **Habsburgs**.
LIE|Liechtenstein|Vaduz|One of only two **doubly landlocked** countries: all its neighbors are landlocked too. The other is Uzbekistan.` });

  add({ id: 'east-europe', name: 'Central and Eastern Europe', topic: 'geo-europe', layer: 'countries', view: [11, 43, 52, 60], rows: `
POL|Poland|Warsaw; Warszawa|On an open plain with few natural barriers, it disappeared from the map between 1795 and 1918, after three **partitions** by Russia, Prussia and Austria.
CZE|Czechia; Czech Republic|Prague; Praha|Ringed by low mountains; its historic heartland is Bohemia.
SVK|Slovakia|Bratislava|Split peacefully from the Czech lands in 1993, in the **Velvet Divorce**; its capital borders two other countries.
HUN|Hungary|Budapest|Hungarian has no close relatives among its neighbors’ languages; the Magyars arrived from the east around 895.
UKR|Ukraine|Kyiv; Kiev|The largest country entirely in Europe. Russia has held Crimea since 2014 and much of the southeast since 2022. The UN General Assembly and most governments count both as Ukraine.
BLR|Belarus|Minsk|The Pripet Marshes in its south split invading armies into two routes.
MDA|Moldova|Chișinău; Chisinau; Kishinev|Lies mostly between the Prut and the Dniester; its main language is Romanian. Transnistria, to the east, broke away with Russian help, but no UN member recognizes it.
ROU|Romania|Bucharest|Speaks a Romance language, unlike all its neighbors except Moldova; the Danube meets the sea here.
RUS|Russia; Russian Federation|Moscow|Spans 11 time zones. Its land is mostly in Asia, its people mostly in Europe. It holds Crimea and other land that most governments count as Ukraine, and the southern **Kurils**, which Japan claims.` });

  add({ id: 'balkans', name: 'The Balkans', topic: 'geo-europe', layer: 'countries', view: [12.5, 34.5, 30, 47.5], rows: `
SVN|Slovenia|Ljubljana|Alps at one end, a short Adriatic coast at the other. The Slovenian philosopher Slavoj Žižek joked that for Slovenes the Balkans begin in Croatia, and for Croats in Serbia.
HRV|Croatia|Zagreb|Its boomerang shape wraps around Bosnia and takes most of the eastern Adriatic coast.
BIH|Bosnia and Herzegovina; Bosnia|Sarajevo|In 1914 Gavrilo Princip shot Archduke **Franz Ferdinand** in Sarajevo, which set off the First World War. The country’s coast is only about 20 km (12 miles) long.
SRB|Serbia|Belgrade|Belgrade guards the meeting of the Danube and the Sava, so it has been fought over again and again.
MNE|Montenegro|Podgorica|The name means “black mountain.” Its own people say it in their language: **Crna Gora**.
KOS|Kosovo|Pristina; Prishtina|Declared independence from Serbia in 2008. Many countries recognize it; Serbia does not.
MKD|North Macedonia; Macedonia|Skopje|Added “North” in 2019 to end a long dispute with Greece over the name, by the **Prespa Agreement**.
ALB|Albania|Tirana|Albanian is a branch of the Indo-European family all by itself.
GRC|Greece|Athens|Mountains kept its ancient cities apart; the sea connected them.
BGR|Bulgaria|Sofia|The Cyrillic alphabet took shape here, in the First Bulgarian Empire.` });

  add({ id: 'mediterranean', name: 'Mediterranean Europe', topic: 'geo-europe', layer: 'countries', view: [-10.5, 33.5, 35.5, 47.5], rows: `
PRT|Portugal|Lisbon; Lisboa|Facing the Atlantic rather than the Mediterranean, it opened Europe’s sea route around Africa. **Vasco da Gama** reached India that way in 1498.
ESP|Spain|Madrid|Much of it is a high, dry plateau called the Meseta, with the capital in the middle.
AND|Andorra|Andorra la Vella|A microstate in the Pyrenees with two heads of state: a Spanish bishop, that of **Urgell**, and the president of France.
ITA|Italy|Rome; Roma|The Alps wall it off to the north, and the Apennines run down its spine.
SMR|San Marino|San Marino; City of San Marino|Claims to be the world’s oldest surviving republic, entirely surrounded by Italy.
VAT|Vatican City; Vatican; Holy See|Vatican City; Vatican|The smallest country in the world, inside Rome.
MCO|Monaco|Monaco|The most densely populated country: about 2 square kilometers (0.8 square miles) on the French Riviera.
MLT|Malta|Valletta|Its language descends from Arabic but is written in Latin letters.
CYP|Cyprus|Nicosia|Divided since 1974, when Turkish troops took the north after a coup backed by Greece’s junta. Only Turkey recognizes the state there. A UN buffer zone, the **Green Line**, crosses the capital.` });

  /* ---------- Middle East, North Africa, Central Asia ---------- */
  add({ id: 'north-africa', name: 'North Africa', topic: 'geo-mideast', layer: 'countries', view: [-18, 7, 40, 38.5], rows: `
MAR|Morocco|Rabat|About 14 km (9 miles) from mainland Spain, and it borders two Spanish cities, Ceuta and Melilla. It holds most of Western Sahara, where the Polisario Front seeks independence.
DZA|Algeria|Algiers|The largest country in Africa. About nine in ten of its people live on the strip north of the Sahara.
TUN|Tunisia|Tunis|Ancient Carthage stood just outside today’s capital.
LBY|Libya|Tripoli|Drinks fossil water, pumped from under the Sahara, that fell as rain thousands of years ago. The network of pipes is called the **Great Man-Made River**.
EGY|Egypt|Cairo|About 95% of its people live on 5% of its land, along the Nile. Cairo is the capital, but ministries have moved to the **New Administrative Capital** nearby. Egypt holds Halaib, which Sudan claims.
SDN|Sudan|Khartoum|The Blue Nile and the White Nile meet at its capital. It has more ancient pyramids than Egypt, many at **Meroë**. It claims Halaib, which Egypt holds, and Abyei, which South Sudan also claims.` });

  add({ id: 'levant-iran', name: 'Turkey, the Levant, Iraq and Iran', ask: { ISR: ['Which city does Israel call its capital?', 'Jerusalem'], PSX: ['In which city is the Palestinian government based?', 'Ramallah'] }, topic: 'geo-mideast', layer: 'countries', view: [25, 24.5, 64, 43], zoomFor: { LBN: 1, ISR: 1, PSX: 1 }, zoomView: [30.5, 28.6, 41, 37.8], rows: `
TUR|Turkey; Türkiye|Ankara|Holds both shores of the Bosporus, the only way for seagoing ships to leave the Black Sea. Since 2022 the country has asked to be called Türkiye in English, too.
SYR|Syria|Damascus|Damascus is among the oldest continuously inhabited cities in the world. Israel has held the Golan Heights since 1967, but nearly all governments count them as Syrian.
LBN|Lebanon|Beirut|The cedar on its flag recalls the mountain forests that supplied Phoenician shipbuilders.
ISR|Israel|Jerusalem|Its claim to Jerusalem as its capital is disputed, and most embassies are in or near Tel Aviv. It holds the Golan Heights, which nearly all governments count as Syrian.
PSX|Palestine; State of Palestine; Palestinian territories|Ramallah; East Jerusalem|The West Bank and Gaza, with Israel in between. Its government sits in Ramallah and claims East Jerusalem as the capital. By late 2025, 157 of 193 UN members had recognized it.
JOR|Jordan|Amman|Its shore on the Dead Sea is part of the lowest land on Earth.
IRQ|Iraq|Baghdad|Ancient Mesopotamia: the land between the Tigris and the Euphrates.
IRN|Iran|Tehran|A high plateau ringed by mountains. Its main language is Persian, which is related to English, not to Arabic.` });

  add({ id: 'arabia', name: 'The Arabian Peninsula', ask: { YEM: ['What is the constitutional capital of Yemen?', 'Sanaa', 'Sana’a'] }, topic: 'geo-mideast', layer: 'countries', view: [33, 11.5, 61, 33], zoomFor: { QAT: 1, BHR: 1 }, zoomView: [45.5, 20.5, 58.5, 31], rows: `
SAU|Saudi Arabia|Riyadh|The largest country in the world without a permanent river.
YEM|Yemen|Sanaa; Sana’a|Overlooks the Bab el-Mandeb strait. The Houthi movement has held Sanaa, the capital, since 2014; the government that most states recognize calls Aden its temporary capital.
OMN|Oman|Muscat|Owns **Musandam**, the tip of land that juts into the Strait of Hormuz, cut off from the rest of the country.
ARE|United Arab Emirates; UAE|Abu Dhabi|A federation of seven emirates. Dubai is the biggest city but not the capital.
QAT|Qatar|Doha|A small peninsula beside the largest natural gas field in the world, the **North Field**. Iran, which shares it, calls its part South Pars.
BHR|Bahrain|Manama|An island state joined to Saudi Arabia by the **King Fahd Causeway**, about 25 km (16 miles) long.
KWT|Kuwait|Kuwait City|At the head of the Persian Gulf, between Iraq and Saudi Arabia. Iraq invaded it in 1990, and an American-led coalition drove it out in the **Gulf War** of 1991.` });

  add({ id: 'central-asia', name: 'The Caucasus and Central Asia', say: { GEO: 'the country of Georgia' }, topic: 'geo-mideast', layer: 'countries', view: [39, 28.5, 88, 56], rows: `
GEO|Georgia|Tbilisi|People have made wine here for about 8,000 years, often in buried jars called **qvevri**. Abkhazia and South Ossetia broke away with Russian help, but nearly all governments count both as part of Georgia.
ARM|Armenia|Yerevan|The first state to adopt Christianity officially, in the early 300s, under King **Tiridates III**.
AZE|Azerbaijan|Baku|Around 1900, the oilfields at Baku produced about half the world’s oil.
KAZ|Kazakhstan|Astana; Nur-Sultan|The largest landlocked country in the world.
UZB|Uzbekistan|Tashkent|Doubly landlocked. Samarkand and Bukhara were great cities of the Silk Roads.
TKM|Turkmenistan|Ashgabat|Most of the country is one desert, the Karakum.
KGZ|Kyrgyzstan|Bishkek|Almost all mountains: the Tian Shan covers most of the country.
TJK|Tajikistan|Dushanbe|Most of its people speak a form of Persian, unlike the Uzbeks and Kyrgyz next door.
AFG|Afghanistan|Kabul|The Hindu Kush splits it in two; the Khyber Pass links it to South Asia.` });

  /* ---------- Asia ---------- */
  add({ id: 'south-asia', name: 'South Asia', ask: { LKA: ['What is the legislative capital of Sri Lanka?', 'Sri Jayawardenepura Kotte', 'Kotte'] }, topic: 'geo-asia', layer: 'countries', view: [59, -2, 98, 38], rows: `
PAK|Pakistan|Islamabad|The Indus runs its whole length, past ancient cities such as Mohenjo-daro. It holds the northwest of Kashmir, which India claims, and claims the part that India holds.
IND|India|New Delhi; Delhi|Passed China in 2023 to become the most populous country. It holds the largest part of Kashmir and claims the rest; it also holds Arunachal Pradesh, which China claims.
NPL|Nepal|Kathmandu|The only country whose flag is not a rectangle or square. It shares Everest with China.
BTN|Bhutan|Thimphu|A Himalayan kingdom whose forests absorb more carbon than the country emits. China claims valleys in its north and west and has built settlements in some of them.
BGD|Bangladesh|Dhaka|Most of it is one giant delta, built by the Ganges and the Brahmaputra.
LKA|Sri Lanka|Sri Jayawardenepura Kotte; Kotte; Colombo|Its colonial name, Ceylon, lives on in tea. Parliament sits in Kotte, beside the main city, Colombo.
MDV|Maldives|Malé; Male|The lowest country on Earth: its highest natural point is about 2.4 meters (8 feet).` });

  add({ id: 'east-asia', name: 'East Asia', topic: 'geo-asia', layer: 'countries', view: [73, 17, 147, 54], rows: `
CHN|China|Beijing; Peking|Uses one official time zone across a country about as wide as the United States. It holds Aksai Chin, a high desert in the east of Kashmir, which India claims.
MNG|Mongolia|Ulaanbaatar; Ulan Bator|The most thinly populated sovereign country, with the coldest capital on average.
PRK|North Korea; DPRK|Pyongyang|Divided from the South near the 38th parallel since 1945.
KOR|South Korea; Republic of Korea|Seoul|Seoul lies only about 50 km (30 miles) from the border with the North, the **Demilitarized Zone**.
JPN|Japan|Tokyo|About three quarters mountainous, so most people crowd onto a few coastal plains. The largest, the **Kanto**, holds Tokyo.
TWN|Taiwan|Taipei|Self-governing and claimed by China. It makes most of the world’s most advanced computer chips, nearly all at one company, **TSMC**.` });

  add({ id: 'southeast-asia', name: 'Southeast Asia', ask: { MYS: ['What is the capital of Malaysia?', 'Kuala Lumpur'] }, topic: 'geo-asia', layer: 'countries', view: [91, -11.5, 142, 29], rows: `
MMR|Myanmar; Burma|Naypyidaw; Nay Pyi Taw|In 2005 it began moving its capital from the port of Yangon to a purpose-built city inland.
THA|Thailand|Bangkok|Never formally colonized, partly because it was a buffer between British Burma and French Indochina. The price was land and unequal treaties.
LAO|Laos|Vientiane|The only landlocked country in Southeast Asia. The Mekong forms much of its border.
KHM|Cambodia|Phnom Penh|The river that drains its great lake, the Tonlé Sap, reverses direction every year.
VNM|Vietnam|Hanoi|Shaped like an S with a rice-growing delta at each end: the Red River and the Mekong.
MYS|Malaysia|Kuala Lumpur; Putrajaya|In two halves, one on the Malay Peninsula and one on Borneo. Kuala Lumpur is the capital, but most ministries have moved to nearby Putrajaya.
SGP|Singapore|Singapore|A port at the narrow end of the Strait of Malacca. Its split from Malaysia in 1965 was long told as an expulsion, but leaders on both sides had worked it out in secret.
IDN|Indonesia|Jakarta|More than 17,000 islands. A new capital, Nusantara, is being built on Borneo to relieve sinking Jakarta and spread wealth beyond Java, but the move keeps being put off.
BRN|Brunei|Bandar Seri Begawan|A small, oil-rich sultanate, split into two pieces by Malaysia.
PHL|Philippines; The Philippines|Manila|More than 7,000 islands, ruled by Spain for over 300 years and then by the United States.
TLS|Timor-Leste; East Timor|Dili|The eastern half of Timor: Portuguese, then occupied by Indonesia, and independent since 2002.` });

  /* ---------- Africa south of the Sahara ---------- */
  add({ id: 'west-africa-1', name: 'West Africa: the Atlantic bulge', topic: 'geo-westafrica', layer: 'countries', view: [-26, 3.5, -6, 18], rows: `
SEN|Senegal|Dakar|Dakar stands on the westernmost point of mainland Africa, the **Pointe des Almadies**.
GMB|The Gambia; Gambia|Banjul|A sliver of land along one river, surrounded by Senegal except at the coast.
GNB|Guinea-Bissau|Bissau|A former Portuguese colony on a coast that was mostly French and British.
GIN|Guinea|Conakry|Holds the world’s largest reserves of bauxite, the ore of aluminum.
SLE|Sierra Leone|Freetown|Freetown was founded in 1792 by **Black Loyalists**, formerly enslaved people who had sided with Britain in the American Revolution.
LBR|Liberia|Monrovia|Free Black Americans settled here from 1822, among the peoples already there, and the settlers’ descendants, the **Americo-Liberians**, ruled until 1980. The capital is named after US President James Monroe.
CPV|Cabo Verde; Cape Verde|Praia|Volcanic Atlantic islands, uninhabited until the Portuguese arrived in the 1400s.` });

  add({ id: 'west-africa-2', name: 'The Gulf of Guinea coast and the Sahel', ask: { CIV: ['What is the official capital of Côte d’Ivoire?', 'Yamoussoukro'], BEN: ['What is the official capital of Benin?', 'Porto-Novo'] }, topic: 'geo-westafrica', layer: 'countries', view: [-18, 3, 25, 28], rows: `
CIV|Côte d’Ivoire; Ivory Coast|Yamoussoukro; Abidjan|The world’s biggest cocoa producer. Yamoussoukro is the official capital, but Abidjan is where the business is.
GHA|Ghana|Accra|Independent in 1957 under **Kwame Nkrumah**, ahead of almost all of colonized Africa south of the Sahara.
TGO|Togo|Lomé; Lome|Only about 55 km (35 miles) wide at the coast, but over 500 km (310 miles) deep.
BEN|Benin|Porto-Novo; Cotonou|Home of the old kingdom of Dahomey. Porto-Novo is the official capital; the government works from Cotonou.
NGA|Nigeria|Abuja|The most populous country in Africa, with over 200 million people and around 500 languages.
MRT|Mauritania|Nouakchott|Where the Sahara meets the Atlantic. One of the world’s longest trains carries its iron ore to the coast.
MLI|Mali|Bamako|Timbuktu was a center of trade and scholarship in the Mali and Songhai empires.
BFA|Burkina Faso|Ouagadougou|The name means roughly “land of upright people.” It was Upper Volta until 1984, when President **Thomas Sankara** renamed it.
NER|Niger|Niamey|More than three quarters of it is Sahara; most people live along its southern edge.
TCD|Chad|N’Djamena; Ndjamena|Named after Lake Chad, which lost about nine tenths of its open water between the 1960s and the 1980s and has partly recovered since.` });

  add({ id: 'central-africa', name: 'Central Africa', ask: { GNQ: ['What is the official capital of Equatorial Guinea?', 'Ciudad de la Paz', 'Oyala'] }, topic: 'geo-westafrica', layer: 'countries', view: [3, -19, 32, 14], rows: `
CMR|Cameroon|Yaoundé; Yaounde|Called “Africa in miniature” for its mix of coast, rainforest, mountains and savanna.
CAF|Central African Republic|Bangui|Named for exactly where it is. The Ubangi River forms much of its southern border.
GNQ|Equatorial Guinea|Ciudad de la Paz; Malabo; Oyala|The only African country with Spanish as an official language. In January 2026 a decree made Ciudad de la Paz, on the mainland, its capital instead of Malabo, on an island.
GAB|Gabon|Libreville|Almost 90% forest, and on the equator.
COG|Republic of the Congo; Congo; Congo-Brazzaville|Brazzaville|Its capital faces Kinshasa across the river: the closest pair of capitals apart from Rome and Vatican City.
COD|Democratic Republic of the Congo; DR Congo; DRC; Congo-Kinshasa|Kinshasa|About the size of Western Europe, and the source of most of the world’s cobalt.
AGO|Angola|Luanda|Portuguese until 1975. Cabinda, its oil-rich exclave, is cut off by the DR Congo.
STP|São Tomé and Príncipe; Sao Tome|São Tomé; Sao Tome|Two volcanic islands in the Gulf of Guinea, almost on the equator.` });

  add({ id: 'east-africa', name: 'East Africa and the Horn', ask: { BDI: ['What is the political capital of Burundi?', 'Gitega'] }, topic: 'geo-eastafrica', layer: 'countries', view: [22, -13, 53, 19], rows: `
SDS|South Sudan|Juba|The newest widely recognized country in the world, independent from Sudan in 2011.
ETH|Ethiopia|Addis Ababa|High, cool plateaus. It defeated an Italian invasion at Adwa in 1896, under Emperor **Menelik II**.
ERI|Eritrea|Asmara|Its independence in 1993 left Ethiopia without a coast.
DJI|Djibouti|Djibouti; Djibouti City|Sits on the Bab el-Mandeb strait and hosts military bases for several rival powers.
SOM|Somalia|Mogadishu|By the usual figures, it has the longest coastline in mainland Africa. Its northwest, Somaliland, has governed itself since 1991, but hardly any state recognizes it.
KEN|Kenya|Nairobi|The Great Rift Valley runs through it from north to south. It holds the Ilemi Triangle in the far northwest, which South Sudan claims.
UGA|Uganda|Kampala|The White Nile leaves Lake Victoria here.
TZA|Tanzania|Dodoma|Formed in 1964 when Tanganyika joined Zanzibar. Kilimanjaro is here.
RWA|Rwanda|Kigali|Known as the land of a thousand hills, and one of the most crowded countries in Africa.
BDI|Burundi|Gitega; Bujumbura|Moved its political capital inland from Bujumbura to Gitega in 2019.` });

  add({ id: 'southern-africa', name: 'Southern Africa and the Indian Ocean', ask: { ZAF: ['What is the executive capital of South Africa?', 'Pretoria'], SWZ: ['What is the administrative capital of Eswatini?', 'Mbabane'] }, topic: 'geo-eastafrica', layer: 'countries', view: [10, -36, 60, -2], rows: `
ZMB|Zambia|Lusaka|Copper, from the **Copperbelt** on its northern border, has dominated its economy for about a century.
MWI|Malawi|Lilongwe|Runs down the western side of Lake Malawi, in the Rift Valley.
MOZ|Mozambique|Maputo|Over 2,000 km (1,200 miles) of Indian Ocean coast. Portuguese until 1975.
ZWE|Zimbabwe|Harare|Named after Great Zimbabwe, a medieval trading city built of stone.
BWA|Botswana|Gaborone|The Okavango River ends here, in an inland delta that never reaches the sea.
NAM|Namibia|Windhoek|Home of the Namib, one of the oldest deserts, kept dry by a cold ocean current, the **Benguela**.
ZAF|South Africa|Pretoria; Cape Town; Bloemfontein|Has three capitals: Pretoria (executive), Cape Town (legislative) and Bloemfontein (judicial). Yet the highest court of all sits in Johannesburg.
LSO|Lesotho|Maseru|The only country entirely above 1,000 meters (3,300 feet), and completely surrounded by South Africa.
SWZ|Eswatini; Swaziland|Mbabane; Lobamba|Called Swaziland until 2018, and one of the last absolute monarchies. The government sits in Mbabane, the king and parliament in Lobamba.
MDG|Madagascar|Antananarivo|Its language, **Malagasy**, is closest to ones spoken in Borneo, on the far side of the Indian Ocean.
COM|Comoros|Moroni|Volcanic islands between Madagascar and Mozambique. Neighboring Mayotte voted to stay French, but the Comoros claims it, and the UN General Assembly has backed that claim.
MUS|Mauritius|Port Louis|Home of the dodo until the 1600s.
SYC|Seychelles|Victoria|Its main islands are granite: scraps of continent left behind when India drifted away.` });

  /* ---------- Americas ---------- */
  add({ id: 'north-central-america', name: 'North and Central America', topic: 'geo-latam', layer: 'countries', view: [-130, 5, -58, 58], zoomFor: { GTM: 1, BLZ: 1, SLV: 1, HND: 1, NIC: 1, CRI: 1, PAN: 1 }, zoomView: [-95, 5.5, -76, 20], rows: `
CAN|Canada|Ottawa|About two in three Canadians live within 100 km (62 miles) of the US border.
USA|United States; United States of America; USA; US; America|Washington, D.C.; Washington; Washington DC|Third in population. A railroad joined its coasts at **Promontory Summit**, Utah, in 1869; the Panama Canal, which it finished in 1914, cut the voyage between them by more than half.
MEX|Mexico|Mexico City|The capital stands on a drained lake, **Texcoco**, over the ruins of the Aztec city of Tenochtitlan, and it is sinking.
GTM|Guatemala|Guatemala City|In the heartland of the Classic Maya, and still home to more than 20 Mayan languages.
BLZ|Belize|Belmopan|The only Central American country whose official language is English. Guatemala claims its southern half, and the case is before the International Court of Justice.
SLV|El Salvador|San Salvador|The smallest and most crowded country in Central America, and the only one with no Caribbean coast.
HND|Honduras|Tegucigalpa|The writer O. Henry had it in mind when he coined the phrase “banana republic,” in the book **Cabbages and Kings** (1904).
NIC|Nicaragua|Managua|Its huge lake, **Lake Nicaragua**, and low ground made it the main rival route for an ocean canal.
CRI|Costa Rica|San José; San Jose|Abolished its army after a civil war in 1948. **José Figueres** struck a wall of the barracks with a sledgehammer to mark it.
PAN|Panama|Panama City|The isthmus bends, so a ship heading from the Atlantic to the Pacific ends up farther east.` });

  add({ id: 'caribbean', name: 'The Caribbean', topic: 'geo-latam', layer: 'countries', view: [-86, 9.5, -58, 27.5], zoomFor: { KNA: 1, ATG: 1, DMA: 1, LCA: 1, VCT: 1, BRB: 1, GRD: 1, TTO: 1 }, zoomView: [-66.5, 9.6, -58, 18.8], rows: `
CUB|Cuba|Havana; La Habana|The largest Caribbean island, about 150 km (90 miles) from Florida.
JAM|Jamaica|Kingston|British for about 300 years; its mountain Maroons, led by **Cudjoe**, forced a peace treaty from Britain in 1739.
HTI|Haiti|Port-au-Prince|The only country founded by a successful slave revolution. **Toussaint Louverture** led it, and Jean-Jacques Dessalines declared independence in 1804.
DOM|Dominican Republic|Santo Domingo|Shares Hispaniola with Haiti. Santo Domingo is the oldest surviving European city in the Americas.
BHS|The Bahamas; Bahamas|Nassau|Some 700 low islands, where Columbus first landed in 1492, on **Guanahaní**. By about 1520 the Spanish had carried off nearly all of their people, the Lucayans, as slaves.
KNA|Saint Kitts and Nevis; St Kitts and Nevis; St Kitts|Basseterre|The smallest sovereign state in the Americas. Alexander Hamilton was born on Nevis.
ATG|Antigua and Barbuda; Antigua|Saint John’s; St John’s; St Johns|Its sheltered harbors made it a base for Britain’s navy. **Nelson’s Dockyard** still stands.
DMA|Dominica|Roseau|Mountainous and rainforested, and often confused with the Dominican Republic.
LCA|Saint Lucia; St Lucia|Castries|An island of about 180,000 people with two Nobel laureates: Arthur Lewis and Derek Walcott.
VCT|Saint Vincent and the Grenadines; St Vincent; St Vincent and the Grenadines|Kingstown|Its volcano, La Soufrière, erupted in 2021 and covered the island in ash.
BRB|Barbados|Bridgetown|The easternmost Caribbean island. It became a republic in 2021.
GRD|Grenada|Saint George’s; St George’s; St Georges|Known for nutmeg. The United States invaded in 1983, in Operation **Urgent Fury**.
TTO|Trinidad and Tobago; Trinidad|Port of Spain|Geologically a piece of South America, just off Venezuela, and the birthplace of the steelpan.` });

  add({ id: 'south-america', name: 'South America', ask: { BOL: ['What is the constitutional capital of Bolivia?', 'Sucre'] }, topic: 'geo-latam', layer: 'countries', view: [-82, -56, -34, 13], rows: `
COL|Colombia|Bogotá; Bogota|The only South American country with coasts on both the Caribbean and the Pacific.
VEN|Venezuela|Caracas|Has the largest proven oil reserves in the world, most of them heavy oil in the **Orinoco Belt**, and the tallest waterfall, Angel Falls.
GUY|Guyana|Georgetown|South America’s only country with English as its official language, now rich in offshore oil. Venezuela claims its western three quarters, the **Essequibo**, and Suriname a corner in the southeast.
SUR|Suriname|Paramaribo|A former Dutch colony, and more than 90% forest. In the **Treaty of Breda** (1667) the Dutch kept it, and England kept New Amsterdam, now New York.
ECU|Ecuador|Quito|Named after the equator. The Galápagos Islands belong to it.
PER|Peru|Lima|Desert coast, high Andes and Amazon forest side by side. Center of the Inca empire.
BOL|Bolivia|Sucre; La Paz|Lost its coast to Chile in the **War of the Pacific** (1879 to 1884) but still has a navy. Sucre is the constitutional capital; the government sits in La Paz.
PRY|Paraguay|Asunción; Asuncion|Most people speak Guaraní, an Indigenous language, alongside Spanish.
BRA|Brazil|Brasília; Brasilia|Borders every South American country except Chile and Ecuador.
CHL|Chile|Santiago|Over 4,000 km (2,500 miles) long but less than 200 km (120 miles) wide on average, squeezed between the Andes and the Pacific.
ARG|Argentina|Buenos Aires|Its grasslands, the Pampas, made it rich once refrigerated ships could carry beef to Europe. Part of its border with Chile is undecided, and it claims the British-held Falklands.
URY|Uruguay|Montevideo|Created in 1828 as a buffer between Argentina and Brazil.` });

  /* ---------- Oceania ---------- */
  add({ id: 'oceania', name: 'Australia and the Pacific', ask: { NRU: ['Naoero has no official capital. Where does its government sit?', 'Yaren', 'Yaren District'] }, topic: 'geo-asia', layer: 'countries', view: [112, -48, 212, 22], rows: `
AUS|Australia|Canberra|Canberra was purpose-built as a compromise between Sydney and Melbourne, to a plan by **Walter Burley Griffin** and Marion Mahony Griffin of Chicago.
NZL|New Zealand; Aotearoa|Wellington|The last large landmass people settled: Polynesians, the ancestors of the **Māori**, arrived around 1250 to 1300.
PNG|Papua New Guinea|Port Moresby|Over 800 languages, more than any other country.
SLB|Solomon Islands|Honiara|Guadalcanal, fought over in 1942 and 1943, is its main island.
VUT|Vanuatu|Port Vila|Once the **New Hebrides**, run jointly by Britain and France, each with its own police, schools and courts.
FJI|Fiji|Suva|More than 300 islands, on both sides of the 180° meridian.
PLW|Palau|Ngerulmud; Melekeok|Its capital is the least populated of any sovereign country.
FSM|Micronesia; Federated States of Micronesia|Palikir|About 600 islands scattered across 2,700 km (1,700 miles) of ocean.
MHL|Marshall Islands|Majuro|Low coral atolls. From 1946 to 1958 the United States tested 67 nuclear weapons here, 23 of them at Bikini and 44 at or near Enewetak. The largest was **Castle Bravo**, in 1954.
NRU|Naoero; Nauru|Yaren|Called Nauru until 2026. Mined away most of its interior for phosphate. It has no official capital; the government sits in Yaren.
KIR|Kiribati|Tarawa; South Tarawa|The only country with land in all four hemispheres.
TUV|Tuvalu|Funafuti|Earns a useful share of its income from its internet ending, .tv.
WSM|Samoa|Apia|Jumped across the International Date Line in 2011, skipping December 30 altogether.
TON|Tonga|Nuku’alofa; Nukualofa|The only Pacific island nation that never lost its own government to a colonial power, and still a kingdom.` });

  /* ---------- US states ---------- */
  add({ id: 'us-northeast', name: 'US states: the Northeast', say: { NY: 'New York State' }, topic: 'geo-usstates', layer: 'states', view: [-81.5, 38.6, -66.5, 47.7], rows: `
ME|Maine|Augusta|The only state that borders just one other state.
NH|New Hampshire|Concord|Has the shortest ocean coast of any coastal state, about 30 km (18 miles).
VT|Vermont|Montpelier|Ran itself as an independent republic from 1777 to 1791, then became the 14th state.
MA|Massachusetts|Boston|The water-powered mills at Lowell made it a cradle of American industry.
RI|Rhode Island|Providence|The smallest state, founded by religious dissenters expelled from Massachusetts, first **Roger Williams** in 1636.
CT|Connecticut|Hartford|Its delegates’ plan, seats by population in one house and equal votes in the other, broke the deadlock at the 1787 convention. It is called the **Connecticut Compromise**.
NY|New York|Albany|The Erie Canal (1825) tied the Great Lakes to New York City and sealed its lead over other ports.
NJ|New Jersey|Trenton|The most densely populated state, between New York and Philadelphia.
PA|Pennsylvania|Harrisburg|Edwin Drake’s 1859 well at Titusville started the American oil industry.` });

  add({ id: 'us-south-atlantic', name: 'US states: the South Atlantic', say: { GA: 'the state of Georgia' }, topic: 'geo-usstates', layer: 'states', view: [-88, 24.5, -74.5, 40.7], rows: `
DE|Delaware|Dover|The first state to ratify the Constitution, and the legal home of most large US companies, whose disputes go to its **Court of Chancery**.
MD|Maryland|Annapolis|Nearly cut in two by Chesapeake Bay. It gave the land for today’s Washington, D.C.
VA|Virginia|Richmond|Birthplace of eight presidents. Richmond was the Confederate capital for most of the Civil War.
WV|West Virginia|Charleston|Broke away from Virginia during the Civil War and became a state in 1863.
NC|North Carolina|Raleigh|The Wright brothers chose Kitty Hawk for its steady wind and soft sand.
SC|South Carolina|Columbia|The first state to secede, in December 1860. The war began at Fort Sumter in Charleston’s harbor.
GA|Georgia|Atlanta|Atlanta grew from a railroad junction; its first name was Terminus.
FL|Florida|Tallahassee|Spanish until 1821, except for 1763 to 1783. St. Augustine (1565) is the oldest continuously occupied European-founded city in the continental US; San Juan, Puerto Rico, is older.` });

  add({ id: 'us-south-central', name: 'US states: the South Central', topic: 'geo-usstates', layer: 'states', view: [-107.5, 25.2, -81, 39.8], rows: `
KY|Kentucky|Frankfort|Mammoth Cave, the longest known cave system, runs through its limestone.
TN|Tennessee|Nashville|The Tennessee Valley Authority’s dams brought electric power to the region from the 1930s.
AL|Alabama|Montgomery|The Montgomery bus boycott of 1955 and 1956, set off by the arrest of **Rosa Parks**, made Martin Luther King Jr. a national figure.
MS|Mississippi|Jackson|The Delta’s rich floodplain became cotton country, worked by enslaved people and later by sharecroppers, who made it a birthplace of the blues.
AR|Arkansas|Little Rock|In 1957 federal troops escorted nine Black students, the **Little Rock Nine**, into Central High School.
LA|Louisiana|Baton Rouge|Its private law still draws on French and Spanish codes, and it has parishes instead of counties.
OK|Oklahoma|Oklahoma City|Once Indian Territory: the Cherokee, Choctaw, Chickasaw, Creek and Seminole were forced here from the Southeast on the Trail of Tears, after the **Indian Removal Act** of 1830.
TX|Texas|Austin|An independent republic from 1836 to 1845.` });

  add({ id: 'us-midwest', name: 'US states: the Midwest', topic: 'geo-usstates', layer: 'states', view: [-98, 35.6, -80, 49.6], rows: `
OH|Ohio|Columbus|The first state carved from the Northwest Territory, where the **Northwest Ordinance** banned slavery in 1787.
MI|Michigan|Lansing|Two peninsulas, touching four of the five Great Lakes.
IN|Indiana|Indianapolis|Calls itself the crossroads of America: several interstate highways meet at Indianapolis.
IL|Illinois|Springfield|Chicago boomed after the **Illinois and Michigan Canal** joined the Great Lakes to the Mississippi there in 1848.
WI|Wisconsin|Madison|A Progressive Era laboratory: in 1911 it passed the first modern state income tax.
MN|Minnesota|Saint Paul; St Paul; St. Paul|The Mississippi begins here, at Lake Itasca.
IA|Iowa|Des Moines|Bounded by two great rivers: the Mississippi on the east and the Missouri on the west.
MO|Missouri|Jefferson City|Admitted as a slave state in 1821 under the Missouri Compromise, balanced by Maine.` });

  add({ id: 'us-plains', name: 'US states: the Plains and Mountains', topic: 'geo-usstates', layer: 'states', view: [-118, 36, -94, 49.8], rows: `
ND|North Dakota|Bismarck|Drilling in the Bakken shale made it one of the top oil states after 2008.
SD|South Dakota|Pierre|The Black Hills were promised to the Lakota in the **Treaty of Fort Laramie** (1868), then taken after gold was found.
NE|Nebraska|Lincoln|The only state whose legislature has a single chamber, which is called **unicameral**.
KS|Kansas|Topeka|Its fight over slavery in the 1850s, “Bleeding Kansas,” foreshadowed the Civil War.
MT|Montana|Helena|From **Triple Divide Peak** in Glacier National Park, water can run to the Pacific, the Gulf of Mexico or Hudson Bay.
WY|Wyoming|Cheyenne|The least populous state, and the first place in the US to give women full voting rights, as a territory in 1869.
CO|Colorado|Denver|The highest state on average; rivers run from it to both sides of the continent.
ID|Idaho|Boise|Hells Canyon, cut by the **Snake River** on its border with Oregon, is deeper than the Grand Canyon.` });

  add({ id: 'us-west', name: 'US states: the West', say: { WA: 'Washington State' }, topic: 'geo-usstates', layer: 'states', view: [-170, 18, -102, 72], zoomFor: { UT: 1, NV: 1, AZ: 1, NM: 1, CA: 1, OR: 1, WA: 1 }, zoomView: [-125.5, 30.8, -102, 49.6], rows: `
UT|Utah|Salt Lake City|The Great Salt Lake is what is left of a much larger ice-age lake, Bonneville.
NV|Nevada|Carson City|The driest state, because the Sierra Nevada wrings the rain out of Pacific air first.
AZ|Arizona|Phoenix|The Grand Canyon exposes rock nearly two billion years old. The dark schist at the bottom is named **Vishnu**.
NM|New Mexico|Santa Fe|Santa Fe, founded around 1610, is the oldest state capital.
CA|California|Sacramento|If it were a country, its economy would be among the five largest in the world.
OR|Oregon|Salem|Crater Lake fills a volcano, **Mount Mazama**, that collapsed about 7,700 years ago.
WA|Washington; Washington State|Olympia|Wet on the west side of the Cascades, close to desert on the east.
AK|Alaska|Juneau|Bought from Russia in 1867 by Secretary of State **William Seward**, for 7.2 million dollars. No road connects its capital to the rest of the state.
HI|Hawaii; Hawai’i|Honolulu|Volcanoes over a hot spot. A kingdom until 1893, when planters and businessmen, mostly of American origin, overthrew Queen Liliuokalani as US troops stood by. Annexed in 1898.` });

  /* ---------- Physical features ---------- */
  add({ id: 'rivers-west', name: 'Great rivers: Africa and the Americas', topic: 'geo-rivers', layer: 'rivers', view: [-170, -40, 45, 71], zoomBy: { af: [-20, -36, 53, 34], na: [-168, 17, -55, 71], sa: [-83, -40, -34, 13] }, rows: `
nile|Nile||Flows north, from the highlands and lakes of East Africa through a desert to the Mediterranean.|af
congo|Congo||Crosses the equator twice, so some part of its basin is always in a rainy season.|af
niger|Niger||Rises near the Atlantic, heads into the Sahara, then bends back to the sea in Nigeria.|af
zambezi|Zambezi||Plunges over Victoria Falls on the border of Zambia and Zimbabwe.|af
amazon|Amazon||Carries more water than the next several largest rivers combined.|sa
orinoco|Orinoco||Linked to the Amazon by a natural channel, the **Casiquiare**, so the two basins share water.|sa
parana|Paraná; Parana||Powers the giant Itaipu Dam and drains to the Río de la Plata.|sa
mississippi|Mississippi||Drains all or part of 31 US states.|na
missouri|Missouri||Longer than the Mississippi, which it joins near St. Louis.|na
rio-grande|Rio Grande; Río Bravo; Rio Bravo||Forms the border between Texas and Mexico.|na
st-lawrence|St. Lawrence; Saint Lawrence; St Lawrence||The outlet of the Great Lakes, and the way into the continent for New France.|na
mackenzie|Mackenzie||Canada’s longest river, flowing north to the Arctic.|na
yukon|Yukon||The route to the Klondike gold rush of the 1890s.|na` });

  add({ id: 'rivers-east', name: 'Great rivers: Europe and Asia', topic: 'geo-rivers', layer: 'rivers', view: [-12, 5, 145, 74], zoomBy: { eu: [-8, 36, 62, 62], sib: [55, 40, 145, 74], as: [58, 5, 125, 42], me: [32, 28, 54, 41] }, rows: `
danube|Danube||Passes through or beside ten countries, more than any other river. Rome used it as a frontier.|eu
rhine|Rhine; Rhein||Europe’s busiest inland waterway, from the Alps to Rotterdam.|eu
volga|Volga||Europe’s longest river. It never reaches an ocean: it ends in the Caspian Sea.|eu
dnieper|Dnieper; Dnipro||The trade route on which Kyiv grew up, used by Vikings whom the Greeks called **Varangians**.|eu
lena|Lena||Drains eastern Siberia to the Arctic and is frozen for more than half the year.|sib
amur|Amur; Heilong Jiang||Forms a long stretch of the border between Russia and China.|sib
yangtze|Yangtze; Chang Jiang||The longest river in Asia, home of the Three Gorges Dam.|as
yellow|Yellow River; Huang He; Yellow; Huang||Named for the silt it carries, washed from the **Loess Plateau**, which has also made it flood and change course disastrously.|as
mekong|Mekong||Runs from the Tibetan Plateau through or along six countries to the South China Sea.|as
ganges|Ganges; Ganga||Sacred to Hindus, and its basin is among the most densely populated on Earth.|as
brahmaputra|Brahmaputra||Starts north of the Himalayas in Tibet, cuts through their eastern end in a giant gorge, the **Yarlung Tsangpo Grand Canyon**, and joins the Ganges.|as
indus|Indus||Cradle of one of the first urban civilizations, around 2600 BCE, called **Harappan** after the ruins at Harappa.|as
tigris|Tigris||The eastern of Mesopotamia’s two rivers. Baghdad stands on it.|me
euphrates|Euphrates||The western of Mesopotamia’s two rivers. Babylon and Ur stood along it.|me` });

  add({ id: 'mountains', name: 'Mountain ranges and high ground', say: { atlas: 'the Atlas Mountains' }, topic: 'geo-relief', layer: 'regions', view: [-170, -56, 180, 72], zoomBy: { na: [-150, 15, -60, 65], sa: [-85, -56, -34, 13], eu: [-12, 28, 65, 68], as: [58, 5, 125, 52], af: [-20, -36, 53, 38], au: [110, -45, 180, -8] }, rows: `
himalayas|Himalayas; Himalaya||Pushed up where India is still plowing into Asia, a few centimeters (an inch or two) a year.|as
tibet|Tibetan Plateau; Plateau of Tibet; Tibet||Averages about 4,500 meters (15,000 feet), and feeds many of Asia’s great rivers.|as
hindu-kush|Hindu Kush||The barrier between Central and South Asia, crossed by famous passes such as the **Salang**.|as
tian-shan|Tian Shan||The “heavenly mountains,” whose meltwater fed the oases of the Silk Roads.|as
urals|Urals; Ural Mountains||An old, worn-down range, usually taken as the border between Europe and Asia.|eu
caucasus|Caucasus; Caucasus Mountains||Holds dozens of languages and Elbrus, usually called Europe’s highest peak. If you draw the border with Asia farther north, as some do, that is Mont Blanc.|eu
alps|Alps||Raised by Africa pushing into Europe.|eu
carpathians|Carpathians; Carpathian Mountains||Curve like a hook around Transylvania.|eu
pyrenees|Pyrenees||The wall between Spain and France.|eu
atlas|Atlas; Atlas Mountains||Separate the Mediterranean coast from the Sahara.|af
ethiopian-highlands|Ethiopian Highlands||The “roof of Africa,” and the source of the Blue Nile, which flows out of **Lake Tana**.|af
rockies|Rocky Mountains; Rockies||The Continental Divide runs along them.|na
appalachians|Appalachians; Appalachian Mountains||Far older than the Rockies, and once part of the same chain as the Scottish Highlands, the **Central Pangean Mountains**.|na
andes|Andes||The longest mountain range on land, raised by an ocean plate, mainly the **Nazca Plate**, sinking beneath the coast.|sa
great-dividing|Great Dividing Range||Catches rain for the east coast and adds a little to the dryness inland.|au` });

  add({ id: 'deserts-plains', name: 'Deserts, basins and plains', say: { thar: 'the Thar Desert' }, topic: 'geo-relief', layer: 'regions', view: [-170, -56, 180, 72], zoomBy: { na: [-150, 15, -60, 65], sa: [-85, -56, -34, 13], as: [40, 5, 125, 52], af: [-20, -36, 60, 38], au: [110, -45, 180, -8] }, rows: `
sahara|Sahara; Sahara Desert||About the size of the United States, and much of it was grassland as recently as 6,000 years ago, in the **African Humid Period**.|af
sahel|Sahel||The dry grassland along the Sahara’s southern edge. The name means “shore.”|af
congo-basin|Congo Basin||Holds the second-largest rainforest in the world.|af
kalahari|Kalahari; Kalahari Desert||More dry savanna than true desert, home of the San.|af
namib|Namib; Namib Desert||A coastal desert that lives on fog.|af
rub-al-khali|Rub’ al Khali; Empty Quarter; Rub al Khali; Arabian Desert||The Empty Quarter: the largest continuous sand desert in the world.|as
thar|Thar; Thar Desert||Straddles the border of India and Pakistan.|as
gobi|Gobi; Gobi Desert||A cold desert deep inside Asia. Mountains and the Tibetan Plateau keep most of the rain away.|as
taklamakan|Taklamakan; Taklimakan; Taklamakan Desert||Silk Road caravans went around it, north or south, not across.|as
deccan|Deccan; Deccan Plateau||The broad, dry plateau of southern India. Lava flows among the largest on Earth, the **Deccan Traps**, buried its northwest about 66 million years ago.|as
great-plains|Great Plains||Dry grassland east of the Rockies. An ancient aquifer, the **Ogallala**, waters part of it and is being pumped down.|na
amazon-basin|Amazon Basin||The largest rainforest and river basin in the world.|sa
atacama|Atacama; Atacama Desert||The driest non-polar desert, trapped between the Andes and a cold current, the **Humboldt**.|sa
pampas|Pampas||Argentina’s fertile grassland.|sa
great-victoria|Great Victoria Desert||The largest desert in Australia.|au` });

  add({ id: 'seas', name: 'Seas and gulfs', topic: 'geo-seas', layer: 'seas', view: [-100, -48, 200, 72], zoomBy: { am: [-100, 5, -45, 66], eu: [-12, 28, 62, 67], in: [30, 0, 102, 33], pa: [95, -5, 180, 66], au: [138, -48, 180, -5] }, rows: `
mediterranean|Mediterranean Sea; Mediterranean||Its only natural outlet to the ocean is 14 km (9 miles) wide, at Gibraltar. About six million years ago it closed, and much of the sea dried up: the **Messinian salinity crisis**.|eu
black-sea|Black Sea||Reached by sea only through the Bosporus. Below about 150 meters (500 feet) it has almost no oxygen.|eu
caspian|Caspian Sea; Caspian||The largest enclosed body of water in the world.|eu
north-sea|North Sea||Shallow almost everywhere. Its southern part was dry land, Doggerland, in the last ice age, until the rising sea drowned it by about 7,000 years ago.|eu
baltic|Baltic Sea; Baltic||Only slightly salty, or **brackish**, which helps its northern end, the Gulf of Bothnia, to freeze every winter.|eu
adriatic|Adriatic Sea; Adriatic||Venice’s sea, between Italy and the Balkans.|eu
aegean|Aegean Sea; Aegean||The island-filled sea between Greece and Turkey.|eu
red-sea|Red Sea||A young ocean, opening as Arabia pulls away from Africa.|in
persian-gulf|Persian Gulf; Arabian Gulf||Shallow, warm, and ringed by a large share of the world’s oil.|in
arabian-sea|Arabian Sea||Sailors crossed it on winds that reverse with the seasons, the **monsoons**.|in
bay-of-bengal|Bay of Bengal||Its northern end is shallow and shaped like a funnel, so cyclones drive deadly storm surges onto the coast. The **Bhola cyclone** of 1970 killed at least 300,000 people.|in
south-china-sea|South China Sea||About a third of world shipping is estimated to pass through it. China claims most of it with its **nine-dash line**, and its neighbors claim parts.|pa
east-china-sea|East China Sea||Between China, Taiwan, Japan and South Korea.|pa
sea-of-japan|Sea of Japan; East Sea||Koreans call it the East Sea.|pa
bering-sea|Bering Sea||Its shallow northern and eastern half was a land bridge, **Beringia**, between Asia and America in the ice age; the rest is a deep basin.|pa
caribbean-sea|Caribbean Sea; Caribbean||Closed off in the east by an arc of volcanic islands, the **Lesser Antilles**, in the north by Cuba, Hispaniola and Puerto Rico, and in the west and south by the mainland.|am
gulf-of-mexico|Gulf of Mexico; Gulf of America||Feeds the Gulf Stream. The US government has called it the Gulf of America since 2025.|am
hudson-bay|Hudson Bay||Its shores are still rising after the ice sheets melted.|am
coral-sea|Coral Sea||Home of the Great Barrier Reef.|au
tasman-sea|Tasman Sea||Separates Australia from New Zealand.|au` });

  add({ id: 'chokepoints', name: 'Straits and canals', topic: 'geo-seas', layer: 'points', view: [-90, -58, 195, 70], zoomBy: { eu: [-12, 27, 45, 62], in: [30, 0, 110, 34], am: [-95, -58, -45, 25], be: [150, 50, 220, 72] }, rows: `
gibraltar|Strait of Gibraltar; Gibraltar||The Mediterranean’s gate to the Atlantic. The rocks on its two sides were the **Pillars of Hercules** of the ancients.|eu|-5.6,35.95
bosporus|Bosporus; Bosphorus; Turkish Straits||The Black Sea’s only exit, through the middle of Istanbul.|eu|29.05,41.12
suez|Suez Canal; Suez||Built by the Frenchman **Ferdinand de Lesseps** and opened in 1869, it cut the sea route from Europe to India by thousands of miles.|eu|32.35,30.6
bab-el-mandeb|Bab el-Mandeb; Bab el Mandeb||The southern door of the Red Sea; its name means “gate of tears.”|in|43.35,12.6
hormuz|Strait of Hormuz; Hormuz||In ordinary times about a fifth of the world’s oil passes through it. In 2026, war choked the traffic.|in|56.4,26.55
malacca|Strait of Malacca; Malacca||The shortest route between the Indian Ocean and East Asia.|in|100.6,3.2
panama-canal|Panama Canal||Lifts ships about 26 meters (85 feet) over the isthmus, using fresh water from **Gatun Lake**.|am|-79.7,9.1
magellan|Strait of Magellan; Magellan||The sheltered passage around South America, before the Panama Canal.|am|-70.9,-53.5
bering-strait|Bering Strait||Separates Asia from America by only about 85 km (53 miles).|be|-169,65.8
dover|Strait of Dover; Dover; English Channel||The narrowest part of the English Channel, about 33 km (21 miles) across.|eu|1.45,51.0` });
})();
