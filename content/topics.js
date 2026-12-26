/* The map itself: 13 fields, each split into regions, each region into topics.
   To add a topic, add a line: id | name | one line about it. Then run "node tools/layout.mjs" to give it a place on the map.
   Ids must never change once used, because your history refers to them.
   focus = how often its lessons come up in daily sessions (0 = only when you choose it). */
(function () {
  const S = PM.addSubject, T = PM.addTopics;

  S({ id: 'maths', name: 'Math', focus: 5, x: 400, y: 200 });
  T('maths', 'Numbers', `
fractions | Fractions and ratios | Parts, proportions and comparing by division
percent | Percentages | Parts per hundred, and changes on top of changes
powers | Powers and roots | Repeated multiplication, and running it backward
primes | Primes and remainders | The atoms of arithmetic, and clock arithmetic
infinity | Infinity and sets | Cantor’s proof that some infinities are bigger than others`);
  T('maths', 'Algebra', `
linear | Linear equations | Finding unknowns when things change at a steady rate
expressions | Algebraic expressions | Rewriting a quantity in a more useful form
quadratics | Quadratics | Squares, parabolas and the formula
matrices | Vectors and matrices | Arrows, grids of numbers and what they do to space
complex | Complex numbers | What happens when you let the square root of minus one exist`);
  T('maths', 'Functions', `
functions | Functions and graphs | Rules that turn one number into another, and their pictures
exponentials | Exponential growth | Growth in proportion to size
logs | Logarithms | The question “what power?” and scales that multiply
sequences | Sequences and series | Patterns that go on, and what they add up to`);
  T('maths', 'Shape and angle', `
geometry | Triangles and circles | The Pythagorean theorem, similarity and the oldest proofs
scaling | Area, volume and scaling | Why giants cannot exist
trig | Trigonometry | Turning angles into lengths
circular | Radians and waves | Angles as distances, and the shape of anything that repeats
topology | Topology | The properties that survive stretching`);
  T('maths', 'Change', `
limits | Limits | What a quantity is heading toward
derivatives | Derivatives | The rate of change at an instant
optimization | Using derivatives | Best, biggest, fastest, and how rates connect
integrals | Integrals | Adding up infinitely many slivers
diffeq | Differential equations | Describing a thing by how it changes`);
  T('maths', 'Chance and proof', `
counting | Counting and combinations | How many ways can it happen?
probability | Probability | Measuring chance, and combining it
bayes | Bayes and evidence | How far new evidence should move you
distributions | Averages and spread | What is typical, and how much things vary
inference | Statistical inference | From a sample to the world, carefully
proof | Logic and proof | How mathematicians know`);

  S({ id: 'physics', name: 'Physics', focus: 1, x: 690, y: 170 });
  T('physics', 'Motion and force', `
kinematics | Motion | Position, velocity and acceleration
newton | Newton’s laws | Why things speed up, slow down and push back
gravity | Gravity and orbits | Falling, and falling around
energy | Energy and work | The quantity that is never lost
momentum | Momentum and symmetry | Why collisions obey accounts, and Noether’s reason
rotation | Rotation | Torque, spin and gyroscopes`);
  T('physics', 'Heat and matter', `
thermo | Heat and thermodynamics | What engines can and cannot do
entropy | Entropy | Why time has a direction
fluids | Pressure and fluids | Floating, flowing and flying
solids | Solids and semiconductors | Why metals conduct and glass is clear`);
  T('physics', 'Waves and fields', `
waves | Waves and sound | How a disturbance moves on while the air or water stays put
light | Light and optics | Reflection, refraction and interference
spectrum | The electromagnetic spectrum | From radio to gamma rays
circuits | Electric circuits | Voltage, current and resistance
magnetism | Magnetism and induction | How motors and generators work
maxwell | Fields and Maxwell | The equations that predicted light`);
  T('physics', 'Modern physics', `
relativity | Special relativity | Time and length depend on motion
generalrel | General relativity | Gravity as the shape of spacetime
quantum | Quantum mechanics | The rules of the very small
nuclear | The nucleus and radioactivity | Decay, fission and fusion
particles | Particle physics | The Standard Model
chaos | Chaos and complexity | Simple rules, unpredictable results`);

  S({ id: 'chem', name: 'Chemistry', focus: 1, x: 900, y: 310 });
  T('chem', 'Atoms and bonds', `
atoms | Atomic structure | Nuclei, shells and orbitals
periodic | The periodic table | Why elements repeat their behavior
bonding | Chemical bonds | Sharing, giving and pooling electrons
molshape | Molecular shape | Why water is bent and what follows
imf | Forces between molecules | What makes things sticky, liquid or solid`);
  T('chem', 'Reactions', `
moles | Moles and balancing | Counting atoms by weighing them
energetics | Energy in reactions | Why some reactions release heat
rates | Rates and catalysts | What makes reactions fast or slow
equilibrium | Equilibrium | When forward and backward balance
acids | Acids and bases | Protons on the move
redox | Redox and batteries | Electrons on the move`);
  T('chem', 'Substances', `
gases | Gases | Pressure, volume and temperature
solutions | Water and solutions | Why things dissolve
organic | Organic chemistry | Carbon and its millions of compounds
polymers | Polymers and materials | Long chains, natural and invented
biochem | The chemistry of life | Sugars, fats, proteins and nucleic acids
analysis | Identifying substances | How chemists know what is there`);

  S({ id: 'earth', name: 'Earth and space', focus: 1, x: 1090, y: 160 });
  T('earth', 'The solid Earth', `
tectonics | Plate tectonics | The moving surface
rocks | Rocks and minerals | How rock is made and remade
quakes | Earthquakes and volcanoes | Where and why the ground gives way
geotime | Deep time | How we know the age of the Earth
interior | Inside the Earth | Core, mantle and the magnetic field`);
  T('earth', 'Air, water and ice', `
weather | Weather | Fronts, storms and forecasts
climate | The climate system | Why the planet is the temperature it is
climatechange | Climate change | What is happening, and how we know
oceans | Oceans and currents | How the sea stores heat and moves it
watercycle | Rivers and groundwater | Where fresh water goes
iceages | Ice ages | Glaciers, orbits and sea level`);
  T('earth', 'Space', `
moon | Moon, tides and eclipses | Our neighbor and its pull
seasons | Seasons and Earth’s motion | Tilt, orbit and day length
solarsystem | The solar system | Planets, moons and leftovers
stars | Stars | How they shine, live and die
galaxies | Galaxies and black holes | Cities of stars
cosmology | The Big Bang | The universe’s history and fate
exoplanets | Planets of other stars | How they are found, and whether anything lives there
spaceflight | Space exploration | Getting there`);

  S({ id: 'life', name: 'Life and medicine', focus: 1, x: 1150, y: 420 });
  T('life', 'Cells and genes', `
cells | Cells | The smallest living units
dna | DNA and genes | How information becomes a body
heredity | Heredity | How traits are passed on
proteins | Proteins and enzymes | The molecules that do the work
photosynthesis | Photosynthesis and respiration | How energy gets into and out of food
biotech | Biotechnology | Reading and editing genomes`);
  T('life', 'Evolution and diversity', `
evolution | Evolution | Descent, selection and drift
lifehistory | The history of life | From the first cells to mammals
humanevolution | Human evolution | Our family tree
microbes | Microbes and viruses | The invisible majority
plants | Plants | How they feed the planet
animals | Animals | Body plans and how they vary
ecology | Ecosystems | Who eats whom, and what follows
biodiversity | Biodiversity and extinction | How many species, and how fast they go
behavior | Animal behavior | Instinct, learning and signals`);
  T('life', 'The human body', `
heart | Heart, lungs and blood | Moving oxygen around
nerves | Brain and nerves | Signals and circuits
immunity | The immune system | Defense, memory and mistakes
digestion | Digestion and metabolism | Turning food into you
hormones | Hormones | Slow messages through the blood
skeleton | Bones and muscles | Support and movement`);
  T('life', 'Medicine', `
infection | Infectious disease | How epidemics start and stop
vaccines | Vaccines and antibiotics | The two great defenses
cancer | Cancer | Cells that stop cooperating
trials | How medicines are tested | Trials, placebos and evidence
publichealth | Public health | Why people live longer now`);

  S({ id: 'geo', name: 'Geography', focus: 5, x: 1385, y: 270 });
  T('geo', 'Places', `
geo-europe | Countries of Europe | Placing and naming 46 countries
geo-mideast | North Africa, Middle East, Central Asia | From Morocco to Kyrgyzstan
geo-asia | Asia and the Pacific | South, East and Southeast Asia, and Oceania
geo-westafrica | West and Central Africa | From Senegal to Angola
geo-eastafrica | East and Southern Africa | From Eritrea to the Cape
geo-latam | The Americas | Canada to Chile, and the Caribbean
geo-usstates | US states | All fifty, and their capitals
geo-rivers | Great rivers | The lines that states and cities follow
geo-relief | Mountains, deserts, plains | The shape of the land
geo-seas | Seas and straits | The water between`);
  T('geo', 'Reading the Earth', `
projections | Map projections | Why every flat map lies
latlong | Latitude, longitude and time | The grid, and how it was won
climatezones | Climate zones | Why deserts and rainforests are where they are
winds | Winds and monsoons | The moving air that makes the seasons
rainshadow | Mountains and rain | Wet on one side, dry on the other
landforms | Landforms | How rivers, ice and wind carve
biomes | Biomes and soils | Climate, written in plants`);
  T('geo', 'People on the land', `
population | Where people live | Crowded and empty
demography | Population change | Births, deaths and the great transition
migration | Migration | Why people move, and what follows
cities | Cities | Why they are where they are
farming | Farming and food | Who grows what, and why there
languagemap | Languages and culture regions | Drawing lines around ways of life`);
  T('geo', 'Power and trade', `
borders | Borders and states | Who drew the lines
chokepoints | Trade routes and chokepoints | The narrow places that matter
resources | Energy and resources | Where they are and who depends on them
development | Development and inequality | Why some places are richer
waterpolitics | Water and conflict | Sharing rivers`);

  S({ id: 'world', name: 'World history', focus: 5, x: 1340, y: 640 });
  T('world', 'Beginnings', `
paleolithic | The first humans spread | Out of Africa and across the world
neolithic | The farming revolution | The biggest change in how people live
mesopotamia | Mesopotamia | The first cities and the first writing
egypt | Ancient Egypt | Three thousand years on one river
indusvalley | The Indus civilization | Great cities we still cannot read
earlychina | Early China | Shang, Zhou and the Mandate of Heaven
bronzeage | The Bronze Age and its collapse | A connected world that fell apart`);
  T('world', 'The classical world', `
greece | Ancient Greece | City-states, democracy and war
persia | The Persian empires | The first superpower
alexander | Alexander and the Greek world | Greek culture from Egypt to India
romerepublic | The Roman Republic | How it rose and why it failed
romeempire | The Roman Empire | Peace, plague and division
han | Qin and Han China | Unification and the scholar-official
indiaclassical | Mauryan and Gupta India | Ashoka, mathematics and trade
axial | The age of Confucius and Buddha | When lasting philosophies and religions took shape`);
  T('world', 'The connected world', `
silkroads | The Silk Roads | Goods, ideas and germs across Eurasia
islamrise | The rise of Islam | From Arabia to an empire in a century
abbasid | The Islamic golden age | Baghdad and the translation movement
byzantium | Byzantium | Rome’s thousand-year afterlife
medieval | Medieval Europe | Lords, church and towns
songchina | Tang and Song China | The most advanced economy of its day
mongols | The Mongol Empire | Destruction and connection
africanempires | African kingdoms | Ghana, Mali, Aksum and Great Zimbabwe
indianocean | The Indian Ocean world | Trade on the monsoon
blackdeath | The Black Death | A third or more of Europe, and what came next
mesoamerica | Maya, Aztec and Inca | Cities without contact with Eurasia`);
  T('world', 'The early modern world', `
renaissance | The Renaissance | Reviving antiquity, inventing the new
reformation | The Reformation | Christianity splits
columbian | The Columbian Exchange | Two worlds meet
slavetrade | The Atlantic slave trade | The forced migration of millions
gunpowder | Ottomans, Safavids, Mughals | Three Muslim empires
mingqing | Ming and Qing China | Silver, stability and size
japan | Japan: shoguns to Meiji | From guarded gates to great power
scirev | The Scientific Revolution | A new way of finding out
enlightenment | The Enlightenment | Reason applied to everything`);
  T('world', 'Revolutions and empires', `
frenchrev | The French Revolution | 1789 to Napoleon
haiti | The Haitian Revolution | The revolution that went furthest
latinindependence | Latin American independence | Bolívar, San Martín and after
industrial | The Industrial Revolution | Coal, cotton and steam
imperialism | The age of empire | Europe divides the world
nationalism | Nationalism | Making Germany and Italy`);
  T('world', 'The last century', `
ww1 | The First World War | How a crisis became a catastrophe
russianrev | The Soviet Union | Revolution, terror and collapse
interwar | Fascism and the interwar years | Democracy in retreat
ww2 | The Second World War | The deadliest conflict in history
holocaust | The Holocaust | The murder of Europe’s Jews
coldwar | The Cold War | Two blocs, many hot wars
decolonization | Decolonization | Empires end, states begin
modernchina | Modern China | From humiliation to superpower
modernmideast | The modern Middle East | Mandates, oil and conflict
since1989 | The world since 1989 | Globalization and its critics`);

  S({ id: 'us', name: 'American history', focus: 4, x: 1060, y: 810 });
  T('us', 'Before the nation', `
precontact | Native America before 1492 | A populated continent
colonies | The thirteen colonies | From Jamestown to the eve of revolution
slaveryroots | Slavery takes root | How a labor system became a racial one
revolution | The American Revolution | From tax protest to independence
constitution | Making the Constitution | A second try at a government`);
  T('us', 'A growing nation', `
earlyrepublic | The early republic | Hamilton, Jefferson and the first parties
jackson | The age of Jackson | Democracy for some
removal | Indian Removal | The Trail of Tears
marketrev | The market revolution | Canals, cotton and wages
reform | Reformers and abolitionists | Awakening and agitation
westward | Westward expansion | Land, war and Manifest Destiny`);
  T('us', 'Civil War and after', `
sectional | The road to the Civil War | Why compromise stopped working
civilwar | The Civil War | Union and emancipation
reconstruction | Reconstruction | The second founding, and its defeat
jimcrow | Jim Crow | Segregation and resistance`);
  T('us', 'Becoming a power', `
gildedage | The Gilded Age | Railroads, steel and strikes
immigration | Immigration | Who came, and who was kept out
progressive | The Progressive Era | Fixing what industry broke
usempire | America becomes a world power | 1898 to the League of Nations
twenties | The 1920s | Jazz, migration and backlash
newdeal | Depression and New Deal | A new idea of government
homefront | World War II at home | Mobilizing a nation`);
  T('us', 'Since 1945', `
coldwarhome | Cold War America | Suburbs, scares and highways
civilrights | The civil rights movement | Law, courage and strategy
sixties | The Great Society | Medicare, immigration reform and unrest
vietnam | The Vietnam War | How it began and what it broke
watergate | Watergate and the 1970s | Trust lost
reagan | The Reagan era | The conservative turn, and what came after
since1990 | America since 1990 | Boom, terror, crash and division`);

  S({ id: 'civics', name: 'Government and economics', focus: 3, x: 760, y: 800 });
  T('civics', 'American government', `
federalism | Federalism | Who decides, state or nation
congress | Congress | How a bill really becomes law
presidency | The presidency | Powers, granted and taken
courts | The courts | Judicial review and how cases travel
billofrights | The Bill of Rights | The first ten amendments
amendments | The later amendments | Seventeen changes since
elections | Elections and voting | Rules that shape results
parties | Parties and interest groups | How politics gets organized`);
  T('civics', 'Political ideas', `
democracy | Democracy and its rivals | Ways to run a state
socialcontract | The social contract | Hobbes, Locke, Rousseau and Rawls
ideologies | Political ideologies | Liberal, conservative, socialist and the rest
international | International relations | War, law and the UN
law | How law works | Common law, civil law and rights`);
  T('civics', 'Choices and markets', `
opportunity | Opportunity cost | The price of the thing you did not do
supplydemand | Supply and demand | How prices carry information
marketfailure | Market failure | When prices leave something out
gametheory | Game theory | When the best move depends on theirs
inequality | Income and inequality | Who gets what, and why`);
  T('civics', 'The whole economy', `
gdp | GDP and growth | Measuring an economy, and what it misses
inflation | Money and inflation | What money is, and why it shrinks
fiscal | Taxes and public debt | How governments pay
centralbanks | Central banks | The price of borrowing
recessions | Recessions and unemployment | Why economies stumble
trade | International trade | Comparative advantage and its losers
finance | Finance and crises | Stocks, bonds and panics
econthinkers | Great economists | Smith, Marx, Keynes and Hayek`);

  S({ id: 'mind', name: 'Mind and society', focus: 1, x: 900, y: 570 });
  T('mind', 'The mind', `
memory | Memory and learning | How things stick
perception | Perception | The brain’s best guess
consciousness | Sleep and consciousness | The hard problem and the nightly one
emotion | Emotion and motivation | What moves us
childhood | Child development | Growing a mind
biases | Biases and decisions | Predictable mistakes
personality | Intelligence and personality | How people differ
mentalhealth | Mental health | What goes wrong, what helps`);
  T('mind', 'Society', `
conformity | Social influence | What other people do to us
sociology | Sociology | Class, norms and institutions
anthropology | Anthropology | Being human in many ways
archaeology | Archaeology | Reading what was thrown away
education | Education | How schools came to be, and what works
media | Media and persuasion | Who shapes what we think`);
  T('mind', 'Language', `
linguistics | How language works | Sounds, words, rules and meaning
langfamilies | Language families | Cousins from Iceland to India
writing | Writing systems | Alphabets and everything else
etymology | Word origins | Fossils in everyday speech`);

  S({ id: 'ideas', name: 'Philosophy and religion', focus: 1, x: 570, y: 610 });
  T('ideas', 'Philosophy', `
greekphil | Socrates, Plato, Aristotle | Where Western philosophy starts
stoics | Stoics, Epicureans, Skeptics | How to live when things go wrong
knowledge | What is knowledge? | Certainty, doubt and evidence
ethics | Ethics | What makes an act right
freewill | Mind and free will | Are we machines, and does it matter?
sciencephil | Philosophy of science | Popper, Kuhn and what counts as science
modernphil | Descartes to Kant | What reason can know without experience
existentialism | Nietzsche and existentialism | Meaning without guarantees
arguments | Arguments and fallacies | Good reasons and bad ones
chinesephil | Confucius and Daoism | Order, virtue and the Way`);
  T('ideas', 'Religion and myth', `
judaism | Judaism | Covenant, law and diaspora
christianity | Christianity | From a Jewish movement to a world religion
islam | Islam | Belief, practice and branches
hinduism | Hinduism | Many paths, one ancient family
buddhism | Buddhism | Suffering, its cause and its end
otherfaiths | Other living religions | Sikhs, Jains, Shinto and more
greekmyth | Greek and Roman myth | Gods behaving badly
worldmyth | Myths of the world | Norse, Egyptian, Maya and more
bible | The Bible | How it was made and why it is everywhere`);

  S({ id: 'arts', name: 'Arts and letters', focus: 1, x: 290, y: 620 });
  T('arts', 'Literature', `
epic | Epic poetry | Gilgamesh, Homer and the Ramayana
tragedy | Tragedy and comedy | The Greek stage and its children
shakespeare | Shakespeare | The plays and why they last
novel | The novel | From Murasaki to Austen
russianlit | The great Russian writers | Tolstoy, Dostoevsky, Chekhov
americanlit | American literature | From Douglass to Morrison
modernism | Modernist writing | Joyce, Woolf, Kafka, Eliot
poetry | Poetry | Meter, form and compression
worldlit | World literature | Achebe, García Márquez, Tagore`);
  T('arts', 'Looking', `
ancientart | Ancient art | Caves, pyramids and marble
renaissanceart | Renaissance art | Perspective, Leonardo, Michelangelo
baroque | Baroque to Rococo | Caravaggio, Rembrandt, Vermeer
impressionism | Impressionism and after | Monet to Van Gogh
modernart | Modern art | Picasso to Pollock
asianart | Art of Asia | Ink, prints and temples
africanart | Art of Africa | Bronze, wood and power
photography | Photography | The machine that changed seeing
architecture | Architecture | Temples, domes and towers`);
  T('arts', 'Music, stage and screen', `
harmony | Scales and harmony | Why some notes go together
classical | Bach to Beethoven | The common practice
romantic | Romantic to modern music | Chopin to Stravinsky
jazz | Blues and jazz | The great invention of Black America
popular | Rock, soul and hip-hop | A century of recorded song
worldmusic | Music around the world | Ragas, gamelan and griots
film | Film | Montage, genre and auteurs
theater | Opera, theater and dance | Performance through time`);

  S({ id: 'tech', name: 'Technology', focus: 1, x: 570, y: 385 });
  T('tech', 'Computing', `
computers | How computers work | From switches to software
algorithms | Algorithms | Recipes, and how fast they run
internet | The internet | Packets, protocols and pages
cryptography | Codes and cryptography | Keeping secrets with math
ai | Artificial intelligence | Machines that learn from examples
chips | Transistors and chips | The most complex things we make`);
  T('tech', 'Energy and machines', `
engines | Engines | Turning heat into motion
grid | The electric grid | The biggest machine in the world
nuclearpower | Nuclear power and weapons | Splitting the atom, for better and worse
renewables | Renewable energy | Sun, wind, water and storage
flight | Flight | From Kitty Hawk to jets
navigation | Navigation and GPS | Knowing where you are`);
  T('tech', 'Making things', `
materials | Steel, concrete, plastic | The stuff the modern world is made of
structures | Bridges and buildings | How things stand up
manufacturing | Mass production | Interchangeable parts to robots
printing | Printing and information | Gutenberg and before
measurement | Measurement | The meter, the second and trust
fertilizer | Feeding billions | Fertilizer and the Green Revolution`);

  /* Invented topics, mixed into the first scan to see how often you claim to know something that does not exist: [name, the field it stands under, the name that it replaced].
     Their places in this list decide where they come up, so a new name always takes the place of an old one. Look for a name on the web before you use it: seven of the first twenty came too close to something real. */
  PM.foils.push(['The Treaty of Valmorel', 'world'], ['Vasquez-Holm numbers', 'maths'], ['The Ostrander Compromise', 'us'], ['Calorific parallax', 'physics'], ['The Brackendale Rebellion', 'world', 'The Tamarind Rebellion'], ['Hargreave’s paradox', 'ideas'],
    ['The Castellane multiplier', 'civics', 'The Trieste school of economics'], ['Counter-tidal subduction', 'earth'], ['The Edict of Matera', 'world', 'The Edict of Marsala'], ['Osmotic inheritance', 'life'], ['The Thorncastle Amendments', 'civics', 'The Ballantyne Amendments'], ['Corinthian minimalism', 'arts'],
    ['Ashgrove syndrome', 'mind'], ['The Hesperian cadence', 'arts'], ['The Lindgaard Doctrine', 'us', 'The Karlov Doctrine'], ['Lateral photosynthesis', 'life'], ['Interstitial mercantilism', 'civics', 'Boreal socialism'], ['The Quillon process', 'chem'], ['The Zemlyan migration', 'world'], ['Sympathetic erosion', 'geo', 'Reciprocal erosion']);
})();
