/* Other names under which people look for a topic: everyday words, famous people, events, things.
   One topic per line:  topic | name; name; …
   A name can stand at several topics. The search also knows the names of the topics themselves, their short descriptions, the lessons, the places on the maps and the questions, so those need not be repeated here. */
PM.addNames(`
fractions | fraction; ratio; proportion; common denominator; mixed number; arithmetic
percent | percentage; interest; compound interest; discount; sales tax; markup; arithmetic
powers | exponent; exponents; square root; cube root; radical; scientific notation
primes | prime number; number theory; divisibility; factors; modular arithmetic; greatest common divisor; Euclid; Fermat; remainder
infinity | infinite; set theory; Cantor; countable; sets
linear | linear equation; solve for x; system of equations; slope; straight line; algebra
expressions | algebra; factoring; polynomial; simplify; distributive property; FOIL; variables
quadratics | quadratic equation; quadratic formula; parabola; completing the square; algebra
matrices | linear algebra; vector; matrix; dot product; determinant; eigenvalue
complex | imaginary number; i; square root of minus one; Euler’s formula
functions | function; graphing; graph; domain and range; inverse function; composition; precalculus
exponentials | exponential function; e; doubling time; half-life; rule of 70; compound growth
logs | logarithm; log; ln; natural log; decibel; Richter scale
sequences | series; Fibonacci; arithmetic sequence; geometric series; sigma notation; Zeno; golden ratio
geometry | geometry; Pythagoras; Pythagorean theorem; triangle; circle; pi; Euclid; angles; similar triangles; Archimedes
scaling | area; volume; surface area; square-cube law; Galileo; scale
trig | sine; cosine; tangent; SOHCAHTOA; law of sines; unit circle; triangle; trigonometry
circular | radian; sine wave; unit circle; periodic function; amplitude; frequency; Fourier
topology | knots; Möbius strip; donut; coffee mug; Euler characteristic; Klein bottle
limits | limit; calculus; continuity; epsilon delta; infinitesimal; Zeno
derivatives | derivative; calculus; differentiation; slope of a curve; tangent line; power rule; chain rule; product rule; Newton and Leibniz
optimization | optimization; calculus; maximum; minimum; related rates; critical point; applications of derivatives
integrals | integral; calculus; integration; area under a curve; antiderivative; fundamental theorem of calculus; Riemann sum
diffeq | differential equation; calculus; modeling; decay; logistic growth
counting | combinatorics; permutation; combination; factorial; binomial; pigeonhole principle
probability | chance; odds; dice; cards; coin flip; gambling; expected value; Monty Hall; statistics; lottery
bayes | Bayes’ theorem; Bayesian; conditional probability; false positive; base rate; medical test; statistics
distributions | stats; mean; median; mode; average; standard deviation; variance; bell curve; normal distribution; statistics; correlation
inference | statistics; stats; p-value; confidence interval; significance; polls; sampling; margin of error; hypothesis test; regression
proof | logic; proofs; mathematical induction; proof by contradiction; Gödel; Euclid; theorem; axiom; syllogism

kinematics | kinematics; speed; velocity; acceleration; free fall; projectile; Galileo; mechanics
newton | Isaac Newton; force; friction; inertia; F = ma; mechanics; laws of motion
gravity | gravitation; orbit; satellite; Kepler; weight; weightlessness; Isaac Newton
energy | work; power; kinetic energy; potential energy; joule; watt; conservation of energy
momentum | collision; impulse; symmetry; Emmy Noether; conservation laws
rotation | torque; angular momentum; gyroscope; spin; centrifugal force; centripetal force; lever
thermo | heat; temperature; thermodynamics; heat engine; Carnot; refrigerator; laws of thermodynamics; absolute zero; Kelvin
entropy | arrow of time; second law of thermodynamics; disorder; Boltzmann; Maxwell’s demon
fluids | pressure; buoyancy; Archimedes; Bernoulli; lift; viscosity; fluid mechanics; hydraulics; aerodynamics
solids | semiconductor; conductor; insulator; crystal; glass; band gap; superconductor; superconductivity
waves | sound; wave; frequency; wavelength; Doppler effect; resonance; acoustics; echo; decibel
light | optics; lens; mirror; refraction; reflection; interference; diffraction; rainbow; color; laser; telescope; microscope
spectrum | radio waves; microwaves; infrared; ultraviolet; X-rays; gamma rays; radiation
circuits | electricity; voltage; current; resistance; Ohm’s law; battery; volt; amp; static electricity
magnetism | magnet; electromagnetism; generator; electric motor; Faraday; compass; induction
maxwell | Maxwell’s equations; electromagnetism; electric field; magnetic field; Faraday; James Clerk Maxwell
relativity | Einstein; Albert Einstein; E = mc2; time dilation; speed of light; twin paradox; spacetime
generalrel | Einstein; Albert Einstein; curved spacetime; gravitational waves; gravity; black hole; wormhole
quantum | quantum physics; quantum theory; Schrödinger’s cat; Heisenberg; uncertainty principle; entanglement; wave function; superposition; Max Planck; Niels Bohr; photon; photoelectric effect
nuclear | radioactivity; radiation; half-life; fission; fusion; Marie Curie; uranium; nucleus; Rutherford
particles | quark; Higgs boson; Standard Model; CERN; electron; neutrino; antimatter; Large Hadron Collider; subatomic particles
chaos | butterfly effect; chaos theory; fractal; complexity; Lorenz; Mandelbrot; double pendulum

atoms | atom; electron; proton; neutron; electron shells; orbital; isotope; Rutherford; Bohr model; Dalton
periodic | element; Mendeleev; noble gas; metal; alkali metal; atomic number; hydrogen; helium; gold
bonding | covalent bond; ionic bond; metallic bond; chemical bonding; electronegativity; Linus Pauling
molshape | molecular shapes; VSEPR; molecular geometry; polarity; polar molecule; water molecule; chirality
imf | hydrogen bond; intermolecular forces; van der Waals; surface tension; boiling point; melting point; states of matter
moles | mole; Avogadro; stoichiometry; balancing equations; chemical equation; molar mass; chemical reaction
energetics | thermochemistry; enthalpy; exothermic; endothermic; Gibbs free energy; combustion; fire; heat of reaction
rates | kinetics; catalyst; reaction rate; activation energy; enzyme
equilibrium | Le Chatelier; Haber process; equilibrium constant; reversible reaction
acids | acid; base; pH; buffer; alkaline; titration; vinegar; baking soda
redox | battery; oxidation; reduction; rust; corrosion; electrochemistry; electrolysis; lithium-ion
gases | gas laws; ideal gas law; Boyle’s law; Charles’s law; Avogadro; pressure; air
solutions | solubility; dissolve; solvent; salt water; concentration; water; osmosis
organic | carbon; hydrocarbon; alkane; alcohol; functional group; benzene; petroleum; methane
polymers | plastic; nylon; rubber; polyethylene; materials science; silk
biochem | biochemistry; carbohydrate; sugar; lipid; fat; amino acid; nucleic acid; macromolecules
analysis | spectroscopy; chromatography; mass spectrometry; chemical analysis; forensic chemistry; crystallography

tectonics | continental drift; tectonic plates; Pangaea; Alfred Wegener; plate boundary; seafloor spreading; subduction
rocks | rock; mineral; igneous; sedimentary; metamorphic; granite; crystal; geology; gems; diamond; rock cycle
quakes | earthquakes; volcanoes; earthquake; volcano; tsunami; Richter scale; lava; Ring of Fire; San Andreas Fault; seismology; eruption
geotime | geological time; geology; age of the Earth; radiometric dating; James Hutton; fossils; strata; geologic time scale; carbon dating
interior | inside of the Earth; Earth’s core; mantle; crust; magnetic field; northern lights; aurora; compass
weather | hurricane; tornado; storm; thunderstorm; rain; snow; clouds; lightning; forecast; meteorology
climate | atmosphere; greenhouse effect; ozone layer; energy balance; air
climatechange | global warming; greenhouse gas; carbon dioxide; CO2; emissions; sea level rise
oceans | ocean; sea; Gulf Stream; current; marine; El Niño; deep sea; oceanography
watercycle | water cycle; groundwater; aquifer; river; flood; hydrology; lake
iceages | ice age; glacier; Milankovitch; sea level; mammoth
moon | tide; eclipse; lunar eclipse; solar eclipse; phases of the moon; moon phases
seasons | season; solstice; equinox; axis; tilt of the Earth; calendar; leap year; summer; winter
solarsystem | planet; Mars; Jupiter; Saturn; Venus; Mercury; Neptune; Uranus; Pluto; asteroid; comet; meteor; sun; astronomy; Copernicus
stars | star; supernova; sun; white dwarf; neutron star; pulsar; constellation; astronomy; red giant
galaxies | galaxy; Milky Way; black hole; Andromeda; dark matter; quasar; Hubble; astronomy
cosmology | cosmology; universe; expansion of the universe; cosmic microwave background; dark energy; dark matter; Hubble; origin of the universe
exoplanets | exoplanet; alien life; aliens; extraterrestrial life; astrobiology; habitable zone; Fermi paradox; Drake equation; SETI
spaceflight | spaceflight; space travel; NASA; rocket; Apollo program; space shuttle; space station; astronaut; Sputnik; Voyager; Moon landing; SpaceX; Neil Armstrong

cells | cell; mitochondria; cell membrane; nucleus; organelle; mitosis; cell division; biology; eukaryote; prokaryote
dna | gene; genetics; genome; double helix; Watson and Crick; RNA; chromosome; Rosalind Franklin; mutation; genetic code; epigenetics
heredity | genetics; Mendel; Gregor Mendel; inheritance; dominant; recessive; Punnett square; traits; genes
proteins | protein; enzyme; amino acid; protein folding; hemoglobin
photosynthesis | chlorophyll; cellular respiration; ATP; Calvin cycle; mitochondria; oxygen
biotech | CRISPR; genetic engineering; GMO; cloning; gene editing; PCR; gene therapy; DNA sequencing; Dolly the sheep; stem cells
evolution | Darwin; Charles Darwin; natural selection; origin of species; adaptation; genetic drift; speciation; survival of the fittest
lifehistory | prehistory of life; dinosaurs; fossils; Cambrian explosion; trilobite; mass extinction; prehistoric life; origin of life; paleontology
humanevolution | Neanderthal; Homo sapiens; Lucy; Homo erectus; apes; Denisovans; human origins
microbes | bacteria; virus; germs; microbiome; fungi; microbiology; archaea; Louis Pasteur; yeast
plants | plant; flower; tree; seed; botany; pollination; leaves
animals | animal; zoology; mammals; insects; birds; fish; reptiles; amphibians; vertebrates; taxonomy; classification
ecology | ecology; ecosystem; food web; food chain; predator; symbiosis; environment; habitat; keystone species
biodiversity | extinction; endangered species; species; conservation; dodo; sixth extinction; coral reef; rainforest
behavior | ethology; instinct; bees; bird migration; Jane Goodall; animal communication
heart | circulatory system; lung; blood pressure; heart attack; breathing; William Harvey; cholesterol; blood type; respiratory system
nerves | brain; neuron; neuroscience; synapse; nervous system; spinal cord; neurotransmitter; dopamine; stroke
immunity | immunity; immune system; antibody; white blood cells; allergy; autoimmune disease; T cells; inflammation; AIDS
digestion | stomach; intestine; liver; metabolism; nutrition; vitamin; gut; calories; food; diet
hormones | insulin; diabetes; thyroid; adrenaline; testosterone; estrogen; endocrine system; puberty; cortisol
skeleton | skeleton; bone; muscle; joint; anatomy; tendon; spine
infection | infection; disease; epidemic; pandemic; COVID; coronavirus; malaria; tuberculosis; cholera; HIV; AIDS; flu; influenza; smallpox; John Snow; epidemiology; germs
vaccines | vaccine; vaccination; antibiotic; penicillin; Alexander Fleming; Edward Jenner; smallpox; polio; Jonas Salk; antibiotic resistance; mRNA; measles
cancer | tumor; chemotherapy; oncology; carcinogen; leukemia; metastasis
trials | clinical trial; placebo; drug testing; medicine; FDA; pharmacology; double blind; drugs
publichealth | life expectancy; sanitation; smoking; hygiene; clean water; John Snow; medicine; nutrition

geo-europe | Europe; European countries; European Union; EU; capitals; Scandinavia; Balkans; England; Scotland; Wales
geo-mideast | Middle East; North Africa; Central Asia; Arab countries; Maghreb; Caucasus; Arabia
geo-asia | Asia; Southeast Asia; South Asia; East Asia; Oceania; Pacific islands; Korea; Burma
geo-westafrica | Africa; West Africa; Central Africa; African countries; Sahel
geo-eastafrica | Africa; East Africa; Southern Africa; Horn of Africa; African countries
geo-latam | South America; Latin America; Central America; North America; Caribbean; West Indies; Americas
geo-usstates | United States; USA; America; state capitals; 50 states; fifty states
geo-rivers | river; rivers of the world
geo-relief | mountain; desert; plain; mountain range; Mount Everest; Sahara; Rocky Mountains; plateau
geo-seas | ocean; sea; gulf; strait; canal; bay; Pacific; Atlantic; Arctic Ocean
projections | map; Mercator; cartography; globe; atlas; Mercator projection; GIS
latlong | time zone; equator; prime meridian; Greenwich; International Date Line; John Harrison; coordinates; latitude; longitude
climatezones | climate; Köppen; tropics; tropical; arid; Mediterranean climate; polar
winds | monsoon; trade winds; jet stream; westerlies; Coriolis effect; El Niño
rainshadow | rain shadow; orographic rain; foehn; chinook
landforms | erosion; canyon; Grand Canyon; river delta; valley; glacier; geomorphology; cave; coast; fjord
biomes | rainforest; savanna; tundra; taiga; grassland; soil; forest; jungle; vegetation
population | population density; overpopulation; census; world population
demography | demographic transition; birth rate; death rate; fertility; aging; population growth; Malthus; baby boom
migration | migrants; refugees; immigration; emigration; diaspora; brain drain
cities | city; urbanization; urban planning; suburb; megacity; slum; Jane Jacobs
farming | agriculture; crops; rice; wheat; corn; livestock; irrigation; plantation
languagemap | culture; languages; dialect; ethnic groups; cultural geography
borders | border; boundaries; geopolitics; Berlin Conference; sovereignty; disputed territory; country
chokepoints | Suez Canal; Panama Canal; Strait of Hormuz; Strait of Malacca; shipping; geopolitics
resources | oil; coal; natural gas; mining; rare earths; OPEC; petroleum; minerals; lithium
development | poverty; developing countries; third world; Global South; foreign aid; rich and poor countries
waterpolitics | water wars; dams; Aral Sea; Jordan River; Colorado River; water scarcity; drought

paleolithic | prehistory; Stone Age; hunter-gatherers; out of Africa; foragers; cavemen; Paleolithic
neolithic | agriculture; Neolithic Revolution; first farmers; Fertile Crescent; domestication; Stone Age; Jericho; Agricultural Revolution
mesopotamia | Sumer; Sumerians; Babylon; Hammurabi; cuneiform; Assyria; Tigris and Euphrates; ziggurat; Gilgamesh; Akkad
egypt | Egyptian history; pharaoh; pyramid; Tutankhamun; King Tut; Cleopatra; hieroglyphs; hieroglyphics; Nile; mummy; Ramses; Nefertiti; Sphinx; Akhenaten; Hatshepsut
indusvalley | Harappa; Mohenjo-daro; Indus Valley; ancient India
earlychina | Shang dynasty; Zhou dynasty; Mandate of Heaven; ancient China; oracle bones; Warring States; Chinese history
bronzeage | Sea Peoples; Hittites; Mycenae; Minoans; Troy; Trojan War; Crete
greece | Greek history; Athens; Sparta; Greeks; Pericles; Battle of Marathon; Peloponnesian War; Parthenon; Thermopylae; Thucydides; Herodotus; Persian Wars; Olympic Games
persia | Persia; Cyrus the Great; Darius; Xerxes; Achaemenid; Iran; Sasanian; Parthian
alexander | Alexander the Great; Hellenistic; Macedonia; Ptolemy; Seleucid; Alexandria
romerepublic | Roman history; Rome; Romans; Julius Caesar; Senate; Cicero; Hannibal; Carthage; Punic Wars; Brutus; Spartacus
romeempire | Roman history; Rome; Romans; Augustus; emperor; Nero; Pompeii; Colosseum; Pax Romana; fall of Rome; Constantine; Marcus Aurelius; Hadrian; gladiator
han | Qin Shi Huang; First Emperor; Han dynasty; Qin dynasty; Great Wall of China; Terracotta Army; ancient China; Chinese history
indiaclassical | Ashoka; Maurya; Gupta; ancient India; zero; Sanskrit
axial | Axial Age; Buddha; Confucius; prophets; origins of religion
silkroads | Silk Road; Marco Polo; caravan; Samarkand; silk
islamrise | early Islam; Muhammad; caliph; caliphate; Umayyad; Mecca; Arab conquests; Quran; Muslims
abbasid | Baghdad; House of Wisdom; al-Khwarizmi; algebra; Avicenna; Ibn Sina; Islamic science; caliphate
byzantium | Constantinople; Byzantine Empire; Justinian; Istanbul; Eastern Roman Empire; Hagia Sophia; Theodora
medieval | Middle Ages; Dark Ages; knights; feudalism; castle; Crusades; Charlemagne; Vikings; Magna Carta; monks; Joan of Arc; Normans; Hundred Years’ War; serfs; William the Conqueror
songchina | Tang dynasty; Song dynasty; gunpowder; compass; paper money; Chinese history
mongols | Genghis Khan; Chinggis Khan; Kublai Khan; Golden Horde; Yuan dynasty; Tamerlane; Timur
africanempires | African empires; Mansa Musa; Timbuktu; Mali Empire; Songhai; Aksum; Great Zimbabwe; Kush; Nubia; Benin; African history
indianocean | monsoon trade; Swahili; Zheng He; spice trade; dhow; Zanzibar; Vasco da Gama; spices
blackdeath | plague; bubonic plague; epidemic
mesoamerica | Maya; Mayans; Aztecs; Inca; Incas; Machu Picchu; Tenochtitlan; Montezuma; Moctezuma; Olmec; pre-Columbian; Teotihuacan
renaissance | Florence; Medici; Leonardo da Vinci; Machiavelli; humanism; Petrarch; Erasmus
reformation | Martin Luther; Protestants; Calvin; Henry VIII; Thirty Years’ War; Catholic Church; Counter-Reformation; Elizabeth I; Tudors; Church of England
columbian | Christopher Columbus; 1492; conquistadors; Hernán Cortés; Pizarro; explorers; Age of Exploration; Age of Discovery; Magellan; New World; smallpox
slavetrade | slavery; slave ship; Middle Passage; triangular trade; slaves; abolition
gunpowder | gunpowder empires; Islamic empires; Ottoman Empire; Mughal Empire; Safavid Empire; Suleiman the Magnificent; Akbar; Taj Mahal; sultan; Shah Jahan
mingqing | Ming dynasty; Qing dynasty; Forbidden City; Great Wall of China; Opium War; Zheng He; Manchu; Chinese history; porcelain
japan | samurai; shogun; Tokugawa; Edo; Meiji Restoration; Commodore Perry; Japanese history
scirev | Galileo; Copernicus; Isaac Newton; Kepler; Francis Bacon; telescope; heliocentrism; scientific method; history of science
enlightenment | Voltaire; Rousseau; John Locke; Montesquieu; Diderot; Age of Reason; Mary Wollstonecraft; Adam Smith
frenchrev | Napoleon; Napoleon Bonaparte; Bastille; guillotine; Louis XVI; Marie Antoinette; Robespierre; Reign of Terror; Waterloo; Versailles
haiti | Toussaint Louverture; Saint-Domingue; Dessalines; slave revolt; Haiti
latinindependence | Simón Bolívar; San Martín; Miguel Hidalgo; Mexican independence; Latin America
industrial | Industrial Revolution; steam engine; James Watt; factory; railroad; cotton mill; Luddites; child labor; Victorian England
imperialism | imperialism; colonialism; British Empire; Scramble for Africa; colonies; Congo; King Leopold; British Raj; Berlin Conference; Boer War
nationalism | Bismarck; Garibaldi; German unification; Italian unification; nation-state; Prussia; 1848
ww1 | WWI; WW1; World War 1; World War I; World War One; Great War; First World War; trenches; Verdun; Somme; Franz Ferdinand; Treaty of Versailles; 1914; Gallipoli
russianrev | Russian Revolution; Lenin; Stalin; USSR; Bolsheviks; communism; Trotsky; Gulag; tsar; Romanovs; 1917; Russia; Rasputin; Holodomor; Russian history
interwar | fascism; Hitler; Adolf Hitler; Mussolini; Nazis; Nazi Germany; Weimar Republic; Spanish Civil War; Franco; Third Reich; appeasement
ww2 | WWII; WW2; World War 2; World War II; World War Two; Second World War; Hitler; Adolf Hitler; Nazi Germany; Nazis; D-Day; Normandy; Winston Churchill; Stalingrad; Hiroshima; Pearl Harbor; Blitz; Battle of Britain; Dunkirk; atomic bomb
holocaust | Shoah; Auschwitz; Anne Frank; genocide; concentration camps; Nazis; Nuremberg trials; antisemitism; Kristallnacht; Final Solution
coldwar | Berlin Wall; Cuban Missile Crisis; NATO; Warsaw Pact; Iron Curtain; Korean War; Khrushchev; Gorbachev; arms race; Soviet Union; Marshall Plan; KGB
decolonization | Gandhi; Mahatma Gandhi; Indian independence; Partition of India; Nehru; apartheid; Nelson Mandela; Nkrumah; Algerian War; Suez Crisis
modernchina | Mao Zedong; Chairman Mao; Cultural Revolution; Great Leap Forward; Deng Xiaoping; Tiananmen Square; Chinese Communist Party; Taiwan; Xi Jinping; Opium Wars; Sun Yat-sen; Hong Kong; Chinese history
modernmideast | Israel; Palestine; Israeli-Palestinian conflict; Iran; Iraq; Gulf War; Saudi Arabia; Arab Spring; Iranian Revolution; Six-Day War; Atatürk; Saddam Hussein; Syria; Zionism; Afghanistan; Taliban
since1989 | globalization; 9/11; September 11; terrorism; Yugoslavia; Rwanda; European Union; Putin; Ukraine; Brexit; war on terror; Bosnia

precontact | pre-Columbian America; Native Americans; American Indians; Cahokia; Iroquois; Haudenosaunee; Pueblo; Mound Builders; indigenous peoples; Mesa Verde
colonies | Jamestown; Plymouth; Pilgrims; Puritans; Mayflower; thirteen colonies; 13 colonies; colonial America; William Penn; Quakers; Thanksgiving; Pocahontas; Salem witch trials
slaveryroots | slavery; 1619; slaves; Bacon’s Rebellion; tobacco; enslaved people; indentured servants; slave codes
revolution | War of Independence; Revolutionary War; American Revolution; Declaration of Independence; George Washington; Boston Tea Party; 1776; Lexington and Concord; Stamp Act; Benjamin Franklin; Thomas Paine; Yorktown; Valley Forge; Paul Revere; Founding Fathers; Boston Massacre
constitution | Constitutional Convention; James Madison; Federalist Papers; Founding Fathers; Articles of Confederation; Shays’ Rebellion; 1787; three-fifths compromise; Great Compromise; US Constitution
earlyrepublic | Alexander Hamilton; Thomas Jefferson; John Adams; Louisiana Purchase; War of 1812; Lewis and Clark; George Washington; Monroe Doctrine; Federalists; Whiskey Rebellion; Sacagawea
jackson | Andrew Jackson; Jacksonian democracy; nullification; Bank War; spoils system; John C. Calhoun; Henry Clay
removal | Trail of Tears; Cherokee; Native Americans; Andrew Jackson; Worcester v. Georgia; Seminole; American Indians
marketrev | Erie Canal; cotton gin; Eli Whitney; Lowell mills; canals; railroads; steamboat; telegraph
reform | Frederick Douglass; abolition; Harriet Tubman; Underground Railroad; Seneca Falls; Elizabeth Cady Stanton; temperance; Second Great Awakening; William Lloyd Garrison; Sojourner Truth; women’s rights; Susan B. Anthony
westward | Manifest Destiny; Oregon Trail; Mexican-American War; Alamo; Gold Rush; pioneers; frontier; Homestead Act; cowboys; transcontinental railroad; James K. Polk; Wild West
sectional | Dred Scott; Bleeding Kansas; Kansas-Nebraska Act; John Brown; Compromise of 1850; Missouri Compromise; secession; Lincoln-Douglas debates; Uncle Tom’s Cabin; causes of the Civil War; Harpers Ferry
civilwar | American Civil War; Abraham Lincoln; Gettysburg Address; Robert E. Lee; Ulysses S. Grant; Confederacy; Emancipation Proclamation; Sherman; Appomattox; Antietam; Jefferson Davis; Fort Sumter
reconstruction | Freedmen’s Bureau; sharecropping; carpetbaggers; Andrew Johnson; Ku Klux Klan; KKK; 13th Amendment; 14th Amendment; 15th Amendment; Black Codes
jimcrow | segregation; Plessy v. Ferguson; lynching; Booker T. Washington; W. E. B. Du Bois; Ida B. Wells; NAACP; separate but equal; racism
gildedage | John D. Rockefeller; Andrew Carnegie; railroads; robber barons; labor unions; Standard Oil; J. P. Morgan; Populists; strikes; Thomas Edison; tenements; monopoly
immigration | immigrants; Ellis Island; Chinese Exclusion Act; Angel Island; nativism; melting pot; Statue of Liberty; citizenship
progressive | Progressives; Theodore Roosevelt; Teddy Roosevelt; trust busting; muckrakers; Upton Sinclair; women’s suffrage; 19th Amendment; Woodrow Wilson; Prohibition; Jane Addams; national parks; suffragettes
usempire | American empire; Spanish-American War; Philippines; Panama Canal; Hawaii; Woodrow Wilson; World War I; League of Nations; Cuba; Puerto Rico; American imperialism; Theodore Roosevelt; Lusitania; Fourteen Points
twenties | Roaring Twenties; Prohibition; Jazz Age; Harlem Renaissance; flappers; Al Capone; Scopes trial; Great Migration; Langston Hughes; Red Scare
newdeal | Great Depression; FDR; Franklin D. Roosevelt; Herbert Hoover; Dust Bowl; Social Security; stock market crash; 1929; Eleanor Roosevelt; 1930s; Black Tuesday
homefront | Pearl Harbor; Japanese internment; Rosie the Riveter; Manhattan Project; rationing; FDR; Franklin D. Roosevelt; WWII; World War II; Harry Truman; GI Bill; Tuskegee Airmen
coldwarhome | McCarthyism; Joseph McCarthy; suburbs; 1950s; Dwight Eisenhower; Red Scare; interstate highways; Harry Truman; baby boom; Korean War; Rosenbergs
civilrights | MLK; Martin Luther King Jr.; Rosa Parks; Brown v. Board of Education; Malcolm X; Civil Rights Act; Voting Rights Act; Selma; Montgomery bus boycott; Little Rock; Freedom Riders; March on Washington; Emmett Till; segregation; Thurgood Marshall
sixties | the sixties; LBJ; Lyndon B. Johnson; JFK; John F. Kennedy; Medicare; Medicaid; War on Poverty; 1960s; hippies; counterculture; feminism; women’s liberation; Cesar Chavez; Woodstock
vietnam | Vietnam; Ho Chi Minh; Tet Offensive; draft; antiwar movement; Gulf of Tonkin; My Lai; Saigon; Pentagon Papers; Kent State; Viet Cong; Agent Orange
watergate | Richard Nixon; Gerald Ford; Jimmy Carter; oil crisis; Iran hostage crisis; impeachment; Roe v. Wade; stagflation
reagan | Ronald Reagan; Reaganomics; 1980s; conservatism; trickle-down; Iran-Contra; George H. W. Bush; war on drugs; Moral Majority
since1990 | Bill Clinton; Barack Obama; Donald Trump; George W. Bush; Joe Biden; 9/11; September 11; Iraq War; Great Recession; Black Lives Matter; January 6; Hurricane Katrina; COVID; opioid crisis

federalism | states’ rights; Tenth Amendment; 10th Amendment; state government; governor; commerce clause; local government; McCulloch v. Maryland
congress | House of Representatives; Senate; lawmaking; filibuster; legislative branch; legislature; senator; Speaker of the House; checks and balances
presidency | president; White House; executive branch; executive order; veto; impeachment; commander in chief; cabinet; vice president; checks and balances
courts | Supreme Court; judicial review; judicial branch; judge; Marbury v. Madison; trial; jury; justices; appeals; John Marshall; SCOTUS
billofrights | First Amendment; 1st Amendment; Second Amendment; 2nd Amendment; Fourth Amendment; Fifth Amendment; freedom of speech; free speech; freedom of religion; freedom of the press; gun rights; Miranda; due process; civil liberties; search and seizure
amendments | Fourteenth Amendment; 14th Amendment; 13th Amendment; 15th Amendment; 19th Amendment; women’s suffrage; equal protection; Equal Rights Amendment; right to vote; 25th Amendment; constitutional amendments
elections | voting; Electoral College; gerrymandering; primary; ranked-choice voting; campaign finance; ballot; swing states; turnout; redistricting; Citizens United
parties | Democrats; Republicans; political parties; lobbying; lobbyist; interest group; two-party system; Republican Party; Democratic Party
democracy | dictatorship; authoritarianism; autocracy; monarchy; parliament; republic; totalitarianism; forms of government; prime minister; oligarchy
socialcontract | Thomas Hobbes; John Locke; Rousseau; John Rawls; Leviathan; state of nature; political philosophy; justice; natural rights
ideologies | liberalism; conservatism; socialism; communism; libertarianism; left and right; anarchism; Marxism; capitalism; feminism; populism
international | United Nations; UN; diplomacy; foreign policy; NATO; treaty; Geneva Conventions; human rights; sanctions; international law; war crimes
law | legal system; common law; civil law; criminal law; contract; tort; Hammurabi; crime; lawyer; precedent; justice
opportunity | economics; economy; trade-off; scarcity; sunk cost; microeconomics; incentives
supplydemand | economics; market; price; elasticity; rent control; minimum wage; microeconomics; shortage; competition
marketfailure | externality; pollution; carbon tax; public goods; monopoly; regulation; tragedy of the commons; free rider; antitrust; economics
gametheory | prisoner’s dilemma; John Nash; Nash equilibrium; strategy; tit for tat; cooperation; zero-sum
inequality | income inequality; wealth; poverty; Gini coefficient; wages; social mobility; Piketty; middle class; rich and poor
gdp | gross domestic product; economic growth; economy; productivity; macroeconomics; standard of living
inflation | hyperinflation; currency; gold standard; consumer price index; CPI; purchasing power; dollar; bitcoin; cryptocurrency; barter; deflation
fiscal | tax; taxes; national debt; budget; deficit; income tax; government spending; IRS; Social Security; fiscal policy; stimulus
centralbanks | Federal Reserve; the Fed; interest rate; monetary policy; Paul Volcker; European Central Bank; money supply; bank
recessions | unemployment; recession; depression; business cycle; Great Depression; Great Recession; Keynes; jobs; economic crisis
trade | tariff; free trade; comparative advantage; David Ricardo; globalization; imports; exports; WTO; NAFTA; protectionism; outsourcing
finance | stock market; stocks; bonds; Wall Street; bank; investing; financial crisis; 2008; mortgage; bubble; tulip mania; insurance
econthinkers | economists; Adam Smith; Karl Marx; John Maynard Keynes; Friedrich Hayek; Milton Friedman; invisible hand; Wealth of Nations; capitalism; communism; economics

memory | learning; forgetting; studying; amnesia; spaced repetition; Ebbinghaus; hippocampus; psychology; mnemonics
perception | senses; vision; hearing; optical illusion; smell; taste; touch; attention; color vision; color blindness; psychology; eye; ear
consciousness | sleep; dream; hard problem; qualia; anesthesia; insomnia; meditation; hypnosis
emotion | motivation; feelings; happiness; fear; stress; anger; love; willpower; Maslow; habits; psychology
childhood | childhood; children; Piaget; attachment; child psychology; babies; adolescence; teenagers; parenting; developmental psychology; Vygotsky; nature and nurture
biases | cognitive bias; confirmation bias; Daniel Kahneman; heuristics; behavioral economics; loss aversion; anchoring; decision making; Thinking, Fast and Slow; psychology
personality | intelligence; IQ; Big Five; introvert; extrovert; Myers-Briggs; Freud; twins; Carl Jung; psychology
mentalhealth | depression; anxiety; therapy; schizophrenia; PTSD; bipolar disorder; psychiatry; ADHD; autism; Sigmund Freud; psychotherapy; addiction; psychology
conformity | conformity; Milgram; obedience; peer pressure; Asch; Stanford prison experiment; bystander effect; groupthink; social psychology; prejudice; stereotypes
sociology | society; social class; Durkheim; Max Weber; bureaucracy; race; gender; norms; culture
anthropology | culture; ethnography; Margaret Mead; kinship; tribe; ritual; Lévi-Strauss; Malinowski; Franz Boas
archaeology | archeology; excavation; ruins; artifact; carbon dating; radiocarbon dating; Stonehenge; Göbekli Tepe; Rosetta Stone; Pompeii
education | school; teaching; teacher; pedagogy; Montessori; John Dewey; university; homework; public schools; Horace Mann; literacy
media | news; journalism; advertising; propaganda; persuasion; social media; misinformation; fake news; newspaper; television; Marshall McLuhan
linguistics | linguistics; language; grammar; syntax; phonetics; Noam Chomsky; semantics; accent; Saussure; sign language; bilingual
langfamilies | Indo-European; languages of the world; Latin; Romance languages; Germanic languages; Sanskrit; Proto-Indo-European; Semitic languages; Basque; Slavic languages; Celtic languages
writing | alphabet; hieroglyphs; hieroglyphics; cuneiform; Chinese characters; Rosetta Stone; Phoenicians; scripts; runes; Hangul; Cyrillic
etymology | etymology; words; vocabulary; Latin roots; Greek roots; loanwords; Old English; dictionary; English language

greekphil | Greek philosophy; ancient philosophy; Allegory of the Cave; Pre-Socratics; Socratic method; The Republic; philosophy; Heraclitus; theory of forms
stoics | Stoicism; Marcus Aurelius; Seneca; Epictetus; Epicurus; Epicureanism; Skepticism; Cynics; Diogenes; philosophy
knowledge | epistemology; truth; skepticism; Gettier; belief; justified true belief; brain in a vat; philosophy; David Hume
ethics | morality; moral philosophy; trolley problem; utilitarianism; Kant; virtue ethics; right and wrong; Jeremy Bentham; John Stuart Mill; categorical imperative; animal rights; Peter Singer; good and evil
freewill | determinism; mind-body problem; dualism; philosophy of mind; soul; Chinese room; personal identity; Ship of Theseus; Libet
sciencephil | philosophy of science; scientific method; Karl Popper; Thomas Kuhn; paradigm shift; falsifiability; pseudoscience; Occam’s razor; hypothesis; theory
modernphil | modern philosophy; René Descartes; Immanuel Kant; David Hume; Spinoza; Leibniz; John Locke; Berkeley; rationalism; empiricism; I think, therefore I am; metaphysics; philosophy
existentialism | Friedrich Nietzsche; Jean-Paul Sartre; Albert Camus; Kierkegaard; Simone de Beauvoir; nihilism; absurd; meaning of life; God is dead; Heidegger
arguments | logic; fallacy; critical thinking; ad hominem; straw man; debate; rhetoric; syllogism; reasoning; slippery slope
chinesephil | Confucius; Confucianism; Taoism; Laozi; Lao Tzu; Tao; Mencius; Zhuangzi; yin and yang; Analects; Tao Te Ching; Legalism; Sun Tzu; Art of War; Chinese philosophy
judaism | Jews; Jewish; Torah; Talmud; Moses; Abraham; synagogue; rabbi; Passover; Sabbath; kosher; Hebrew; Kabbalah; Maimonides; Hanukkah; religion
christianity | Jesus Christ; Christians; Catholic Church; Protestants; Orthodox Church; pope; Saint Paul; Trinity; gospel; Saint Augustine; Thomas Aquinas; Easter; Christmas; Vatican; religion
islam | Muslims; Quran; Koran; Muhammad; Mecca; Ramadan; Sunni; Shia; Shiite; Five Pillars; Sufism; mosque; Allah; hajj; sharia; religion
hinduism | Hindu; Vedas; Krishna; Vishnu; Shiva; Brahma; karma; dharma; yoga; caste; Bhagavad Gita; Upanishads; reincarnation; religion
buddhism | Buddha; Siddhartha Gautama; nirvana; Zen; Dalai Lama; Four Noble Truths; meditation; Tibet; karma; reincarnation; religion
otherfaiths | religions; Sikhism; Jainism; Shinto; Zoroastrianism; Bahá’í; Baha’i; Vodou; Voodoo; animism; Rastafari; religion; world religions
greekmyth | Greek mythology; Roman mythology; Zeus; Jupiter; Athena; Hercules; Apollo; Aphrodite; Venus; Medusa; Mount Olympus; Poseidon; Hades; Odysseus; Minotaur; Prometheus; Pandora; Achilles; Orpheus; Dionysus; mythology; gods
worldmyth | myths; mythology; Norse mythology; Thor; Odin; Loki; Egyptian gods; Osiris; Isis; Anansi; Quetzalcoatl; flood myth; creation myth; legends; folklore; fairy tales; trickster; Ragnarok; King Arthur; gods
bible | Old Testament; New Testament; Genesis; Moses; King James Bible; gospels; Dead Sea Scrolls; scripture; Exodus; psalms; Hebrew Bible; Noah; Adam and Eve; prophets; King David

epic | Homer; Iliad; Odyssey; Gilgamesh; Aeneid; Virgil; Ramayana; Mahabharata; Beowulf; Achilles; Odysseus; Paradise Lost; John Milton; Dante; Divine Comedy; Trojan War
tragedy | Sophocles; Oedipus; Antigone; Aeschylus; Euripides; Aristophanes; Greek theater; catharsis; drama; plays; Medea; Molière; Ibsen
shakespeare | William Shakespeare; Hamlet; Macbeth; Romeo and Juliet; King Lear; Othello; sonnets; Globe Theatre; The Tempest; A Midsummer Night’s Dream; Elizabethan theater; plays; literature
novel | novels; Jane Austen; Pride and Prejudice; Charles Dickens; Don Quixote; Cervantes; Tale of Genji; Murasaki Shikibu; Frankenstein; Mary Shelley; Brontë; Flaubert; Madame Bovary; fiction; Robinson Crusoe; George Eliot; Middlemarch; Victor Hugo; literature
russianlit | Leo Tolstoy; War and Peace; Anna Karenina; Fyodor Dostoevsky; Crime and Punishment; Anton Chekhov; Pushkin; Gogol; Russian literature; Brothers Karamazov; Solzhenitsyn; Nabokov; literature
americanlit | Mark Twain; Huckleberry Finn; Moby-Dick; Herman Melville; Ernest Hemingway; F. Scott Fitzgerald; The Great Gatsby; Toni Morrison; William Faulkner; John Steinbeck; Nathaniel Hawthorne; The Scarlet Letter; Edgar Allan Poe; Henry David Thoreau; Emerson; To Kill a Mockingbird; James Baldwin; Zora Neale Hurston; Ralph Ellison; literature
modernism | James Joyce; Ulysses; Virginia Woolf; Franz Kafka; T. S. Eliot; The Waste Land; stream of consciousness; Marcel Proust; Ezra Pound; Samuel Beckett; Metamorphosis; literature
poetry | poem; sonnet; haiku; rhyme; Emily Dickinson; Walt Whitman; Robert Frost; John Keats; Wordsworth; iambic pentameter; verse; Basho; Rumi; Lord Byron; William Blake; Sappho; W. B. Yeats; Sylvia Plath; literature
worldlit | Chinua Achebe; Things Fall Apart; Gabriel García Márquez; One Hundred Years of Solitude; Rabindranath Tagore; magical realism; Jorge Luis Borges; Salman Rushdie; postcolonial literature; Naguib Mahfouz; Wole Soyinka; Arabian Nights; Pablo Neruda; literature
ancientart | cave painting; Lascaux; Greek sculpture; Venus de Milo; Egyptian art; statue; prehistoric art; sculpture; Roman art; mosaic; pottery; Elgin Marbles; art history
renaissanceart | Leonardo da Vinci; Mona Lisa; Michelangelo; Sistine Chapel; Raphael; Botticelli; The Last Supper; Donatello; Titian; Jan van Eyck; perspective; fresco; Giotto; Albrecht Dürer; Hieronymus Bosch; Bruegel; painting; art history
baroque | Caravaggio; Rembrandt; Vermeer; Rubens; Velázquez; Bernini; Artemisia Gentileschi; Girl with a Pearl Earring; Rococo; Dutch Golden Age; still life; painting; art history
impressionism | Claude Monet; Vincent van Gogh; Renoir; Degas; Paul Cézanne; Gauguin; Seurat; Water Lilies; Starry Night; Édouard Manet; pointillism; Mary Cassatt; painting; art history
modernart | Pablo Picasso; cubism; Jackson Pollock; Andy Warhol; Salvador Dalí; surrealism; abstract art; Matisse; Kandinsky; Mondrian; Marcel Duchamp; pop art; Guernica; Mark Rothko; Frida Kahlo; Georgia O’Keeffe; contemporary art; Edvard Munch; expressionism; painting; art history
asianart | Hokusai; The Great Wave; woodblock print; ukiyo-e; calligraphy; Chinese painting; Japanese art; porcelain; Angkor Wat; Buddhist art; Islamic art; Indian art; Chinese art
africanart | African masks; Benin Bronzes; Ife; kente; African sculpture; Yoruba; Dogon; textiles
photography | photo; camera; Ansel Adams; Daguerre; daguerreotype; Dorothea Lange; Henri Cartier-Bresson; Migrant Mother; photojournalism; pictures
architecture | building; cathedral; Gothic architecture; Frank Lloyd Wright; Notre-Dame; Parthenon; Pantheon; Le Corbusier; skyscraper; Bauhaus; Gaudí; Hagia Sophia; Taj Mahal; castle; column; Eiffel Tower
harmony | music theory; scale; chord; octave; pitch; key; interval; major and minor; tuning; melody; counterpoint; rhythm; piano; notes; circle of fifths; temperament; music
classical | Johann Sebastian Bach; Wolfgang Amadeus Mozart; Ludwig van Beethoven; Haydn; classical music; symphony; fugue; sonata; Vivaldi; Handel; concerto; orchestra; composer; music
romantic | Chopin; Stravinsky; Wagner; Tchaikovsky; Debussy; Schubert; Brahms; Rite of Spring; Liszt; Mahler; Schoenberg; Verdi; Rachmaninoff; classical music; composer; symphony; music
jazz | Louis Armstrong; Duke Ellington; Miles Davis; John Coltrane; Billie Holiday; swing; bebop; improvisation; New Orleans; Charlie Parker; Robert Johnson; Ella Fitzgerald; ragtime; Scott Joplin; music
popular | popular music; rock and roll; rock music; pop music; hip hop; rap; The Beatles; Elvis Presley; soul music; Motown; punk; country music; Bob Dylan; Michael Jackson; Aretha Franklin; funk; disco; Rolling Stones; Jimi Hendrix; James Brown; Chuck Berry; reggae; Bob Marley; folk music; songs; music
worldmusic | world music; raga; sitar; Ravi Shankar; gamelan; griot; drumming; samba; flamenco; Fela Kuti; Afrobeat; Indian music; tango; salsa; folk music; music
film | movie; cinema; Alfred Hitchcock; Akira Kurosawa; Citizen Kane; Orson Welles; Hollywood; director; Charlie Chaplin; documentary; Eisenstein; French New Wave; animation; Walt Disney; silent film; Stanley Kubrick; Fellini; Ingmar Bergman; film noir
theater | opera; ballet; dance; musical; Broadway; Verdi; Puccini; theatre; drama; Bertolt Brecht; kabuki; Martha Graham; acting; Wagner; Carmen; choreography; Arthur Miller

computers | computer; software; hardware; programming; CPU; Alan Turing; Ada Lovelace; Charles Babbage; binary; operating system; coding; logic gate; bits and bytes; John von Neumann; Grace Hopper; computer science; quantum computer
algorithms | algorithm; sorting; big O; P versus NP; Turing machine; recursion; computational complexity; computer science; Dijkstra; halting problem; binary search; programming; coding
internet | web; World Wide Web; Tim Berners-Lee; TCP/IP; Google; email; ARPANET; browser; Wi-Fi; network; website; undersea cables; search engine; router
cryptography | encryption; cipher; Enigma; code breaking; RSA; Bletchley Park; Alan Turing; password; public key; blockchain; bitcoin; Caesar cipher; hacking; cybersecurity; code talkers
ai | AI; machine learning; neural network; ChatGPT; deep learning; robot; large language model; LLM; Turing test; chatbot; AlphaGo; Deep Blue; Geoffrey Hinton
chips | transistor; semiconductor; microchip; silicon; Moore’s law; integrated circuit; computer chip; Intel; TSMC; processor; microprocessor; Bell Labs; electronics; Silicon Valley
engines | engine; motor; steam engine; car; automobile; internal combustion engine; diesel; jet engine; James Watt; turbine; Carnot; gasoline; train; locomotive
grid | electricity; power grid; Nikola Tesla; Thomas Edison; Westinghouse; AC/DC; alternating current; power plant; blackout; transformer; light bulb; electric power
nuclearpower | atomic bomb; nuclear bomb; nuclear weapons; Manhattan Project; Robert Oppenheimer; Chernobyl; Fukushima; nuclear reactor; Hiroshima; fission; fusion; hydrogen bomb; Three Mile Island; nuclear energy; Enrico Fermi; nuclear waste; Los Alamos
renewables | solar power; solar panel; wind power; wind turbine; hydropower; geothermal; green energy; clean energy; battery; dam; biofuel; sustainability; alternative energy
flight | airplane; aviation; Wright brothers; plane; aircraft; helicopter; lift; wing; jet; Amelia Earhart; Charles Lindbergh; drone; hot-air balloon; aerodynamics; zeppelin
navigation | compass; sextant; astrolabe; longitude; sailing; satellite navigation; lighthouse; Polynesian navigation; John Harrison; radar; chronometer
materials | iron; glass; cement; aluminum; ceramics; alloy; Bessemer process; metal; metallurgy; materials science; carbon fiber; Roman concrete; recycling; bronze; paper
structures | structures; structural engineering; bridge; building; skyscraper; dam; tunnel; civil engineering; Brooklyn Bridge; arch; engineering; Golden Gate Bridge; truss; suspension bridge; construction; Tacoma Narrows; Eiffel Tower
manufacturing | manufacturing; assembly line; factory; Henry Ford; automation; robot; Model T; Toyota; 3D printing; supply chain; shipping container; industry; Frederick Taylor; industrial engineering
printing | Johannes Gutenberg; printing press; book; movable type; newspaper; library; information theory; Claude Shannon; telegraph; publishing; telephone; radio; Alexander Graham Bell; Morse code; television
measurement | metric system; units; kilogram; clock; time; atomic clock; weights and measures; calendar; Celsius; Fahrenheit; thermometer; precision; metrology
fertilizer | Green Revolution; Haber-Bosch; Fritz Haber; Norman Borlaug; nitrogen; famine; hunger; agriculture; pesticides; ammonia; GMO; food
`);
