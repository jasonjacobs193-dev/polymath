/* Books and courses for each field, then the order in which lessons come up. */
Object.assign(PM.books, {
  maths: [
    { title: 'Calculus Made Easy', by: 'Silvanus P. Thompson', note: 'Written in 1910 for people who had been frightened by the subject. Its motto: “What one fool can do, another can.” Free online.', topics: ['limits', 'derivatives', 'integrals'], url: 'https://www.gutenberg.org/ebooks/33283' },
    { title: 'Essence of Calculus', by: 'Grant Sanderson (3Blue1Brown)', note: 'Short free films that let you *see* why each rule is true. Watch one before you study it and again afterward.', topics: ['derivatives', 'integrals', 'limits', 'optimization'], url: 'https://www.3blue1brown.com/topics/calculus' },
    { title: 'The Feynman Lectures, volume I, chapters 8 and 9', by: 'Richard Feynman, Robert Leighton and Matthew Sands', note: 'Calculus from the side of physics. Speed and distance come out of small steps, and a planet goes around the Sun in small steps of time, with arithmetic. Free online.', topics: ['derivatives', 'diffeq'], url: 'https://www.feynmanlectures.caltech.edu/I_08.html' },
    { title: 'Infinite Powers', by: 'Steven Strogatz', note: 'What calculus is for, from Archimedes to HIV drugs. No exercises, much insight.', topics: ['derivatives', 'integrals', 'diffeq', 'infinity'] },
    { title: 'Precalculus', by: 'OpenStax', note: 'A free full textbook with plenty of exercises, for when you want more practice than this app gives.', topics: ['functions', 'exponentials', 'logs', 'trig', 'circular'], url: 'https://openstax.org/details/books/precalculus-2e' },
    { title: 'Calculus, Volume 1', by: 'OpenStax', note: 'The free counterpart of the thick book from your college course: limits, derivatives and integrals.', topics: ['limits', 'derivatives', 'optimization', 'integrals'], url: 'https://openstax.org/details/books/calculus-volume-1' },
    { title: 'Calculus, Volume 2', by: 'OpenStax', note: 'Harder integrals, differential equations and infinite series. A third volume takes all of this into three dimensions.', topics: ['diffeq', 'sequences'], url: 'https://openstax.org/details/books/calculus-volume-2' },
    { title: 'How Not to Be Wrong', by: 'Jordan Ellenberg', note: 'Mathematics as an extension of common sense: lotteries, elections, missing bullet holes.', topics: ['probability', 'inference', 'linear', 'percent'] },
    { title: 'The Art of Statistics', by: 'David Spiegelhalter', note: 'How to learn from data without fooling yourself.', topics: ['inference', 'distributions', 'bayes'] },
    { title: 'The Joy of x', by: 'Steven Strogatz', note: 'Thirty short essays, from counting to infinity. The gentlest way back in.' },
    { title: 'Measurement', by: 'Paul Lockhart', note: 'Geometry as an art, by a teacher who hates how it is taught.', topics: ['geometry', 'scaling', 'proof'] }
  ],
  geo: [
    { title: 'Goode’s World Atlas', by: 'Rand McNally', note: 'The atlas of American classrooms. Keep one next to you and look up every place that you read about.' },
    { title: 'Human Geography: People, Place, and Culture', by: 'Erin H. Fouberg and Alexander B. Murphy', note: 'The standard college text, used in many AP courses. Any older edition will do.', topics: ['population', 'demography', 'migration', 'cities', 'farming', 'languagemap', 'borders', 'development'] },
    { title: 'World Regional Geography', by: 'Caitlin Finlayson', note: 'A free textbook that goes region by region, with one big theme for each. It is short, and its figures end around 2019.', url: 'https://socialsci.libretexts.org/Bookshelves/Geography_(Human)/World_Regional_Geography_(Finlayson)' },
    { title: 'How to Lie with Maps', by: 'Mark Monmonier', note: 'Short, funny and sharp. You will never look at a map in the same way.', topics: ['projections', 'latlong'] },
    { title: 'Mapping, Society, and Technology', by: 'Steven Manson and others', note: 'A free textbook on how maps are made, how to read them and how they mislead.', topics: ['projections', 'latlong'], url: 'https://open.lib.umn.edu/mapping/' },
    { title: 'Prisoners of Geography', by: 'Tim Marshall', note: 'Vivid and quick. Critics say that it gives too much credit to mountains and too little to people. Read it and argue.', topics: ['borders', 'chokepoints', 'resources', 'geo-relief'] },
    { title: 'Factfulness', by: 'Hans Rosling', note: 'Take the quiz at the start before you read on. Most experts do worse than chance.', topics: ['population', 'demography', 'development'] },
    { title: 'Nature’s Metropolis', by: 'William Cronon', note: 'How Chicago made the prairie and the prairie made Chicago. One of the great works of American history as well.', topics: ['cities', 'resources', 'farming'] },
    { title: 'Cadillac Desert', by: 'Marc Reisner', note: 'Water and power in the American West.', topics: ['waterpolitics', 'geo-rivers'] }
  ],
  world: [
    { title: 'Crash Course World History', by: 'John Green', note: 'A free first pass through any period, some twelve minutes at a time. Fast and opinionated.', url: 'https://thecrashcourse.com/topic/worldhistory1/' },
    { title: 'The Silk Roads', by: 'Peter Frankopan', note: 'World history with Persia and Central Asia at the center, where they belong.', topics: ['silkroads', 'persia', 'islamrise', 'abbasid', 'mongols', 'modernmideast'] },
    { title: '1177 B.C.', by: 'Eric H. Cline', note: 'The first global collapse, told like a detective story.', topics: ['bronzeage', 'egypt', 'mesopotamia'] },
    { title: 'SPQR', by: 'Mary Beard', note: 'Rome without the marble: how do we know, and what do we not know?', topics: ['romerepublic', 'romeempire'] },
    { title: 'The Golden Rhinoceros', by: 'François-Xavier Fauvelle', note: 'Thirty-four short pieces on the African Middle Ages, each built from a few scraps of evidence.', topics: ['africanempires', 'indianocean'] },
    { title: '1493', by: 'Charles C. Mann', note: 'What happened after the two halves of the world met: rubber, malaria, potatoes and silver.', topics: ['columbian', 'slavetrade', 'mingqing'] },
    { title: 'The French Revolution: A Very Short Introduction', by: 'William Doyle', note: 'How the old order fell, and where the Revolution fell short of its hopes, in about 150 small pages.', topics: ['frenchrev'] },
    { title: 'Avengers of the New World', by: 'Laurent Dubois', note: 'The best modern account of the revolution in Haiti, and the place to start.', topics: ['haiti'] },
    { title: 'The Black Jacobins', by: 'C. L. R. James', note: 'The revolution in Haiti, by a writer who wanted another one. From 1938 and still on fire. Read it second: James did not know that Toussaint had been free for years before the rising.', topics: ['haiti', 'slavetrade'] },
    { title: 'The Great Divergence', by: 'Kenneth Pomeranz', note: 'Why England and not the Yangtze delta? The book that began the modern debate. Demanding.', topics: ['industrial', 'mingqing'] },
    { title: 'King Leopold’s Ghost', by: 'Adam Hochschild', note: 'How the king of Belgium made the Congo his private property, at the cost of millions of lives, and how a young shipping agent exposed him.', topics: ['imperialism'] },
    { title: 'The Sleepwalkers', by: 'Christopher Clark', note: 'How Europe went to war in 1914. Read it together with Annika Mombauer’s essay “Guilt or Responsibility?” She gives Germany more of the blame.', topics: ['ww1', 'nationalism'] },
    { title: 'Guilt or Responsibility?', by: 'Annika Mombauer', note: 'A hundred years of argument about the origins of the First World War, in one essay that is free to read.', topics: ['ww1'], url: 'https://doi.org/10.1017/S0008938915001144' },
    { title: 'World War II: A Very Short Introduction', by: 'Gerhard L. Weinberg', note: 'Where the war came from, how it went, and what it did to soldiers and civilians, in fewer than 150 small pages. Start here.', topics: ['ww2'] },
    { title: 'Blood and Ruins', by: 'Richard Overy', note: 'The long version, more than 1,000 pages. It begins with Japan in China in 1931 and sees the war as the last great fight over empires.', topics: ['ww2'] },
    { title: 'War and Genocide', by: 'Doris L. Bergen', note: 'A concise history of the Holocaust within the story of the war. It covers the other victims of the Nazis as well. Start here.', topics: ['holocaust'] },
    { title: 'Nazi Germany and the Jews, 1933–1945', by: 'Saul Friedländer', note: 'The great account, in which victims, persecutors and ordinary Germans all speak. Look for the one-volume edition that Orna Kenan shortened, about 500 pages.', topics: ['holocaust'] },
    { title: 'Postwar', by: 'Tony Judt', note: 'Europe since 1945. Long, and hard to put down.', topics: ['coldwar', 'since1989'] },
    { title: 'World History, Volume 1: to 1500', by: 'OpenStax', note: 'A free and up-to-date college textbook, from the first humans to the Renaissance. A good spine to hang everything else on.', topics: ['paleolithic', 'neolithic', 'mesopotamia', 'egypt', 'indusvalley', 'earlychina', 'bronzeage', 'greece', 'persia', 'alexander', 'romerepublic', 'romeempire', 'han', 'indiaclassical', 'axial', 'silkroads', 'islamrise', 'abbasid', 'byzantium', 'medieval', 'songchina', 'mongols', 'africanempires', 'indianocean', 'blackdeath', 'mesoamerica', 'renaissance'], url: 'https://openstax.org/details/books/world-history-volume-1' },
    { title: 'World History, Volume 2: from 1400', by: 'OpenStax', note: 'The free college textbook for everything from about 1400 to today. Good for the wide view.', topics: ['reformation', 'columbian', 'slavetrade', 'gunpowder', 'mingqing', 'japan', 'scirev', 'enlightenment', 'frenchrev', 'haiti', 'latinindependence', 'industrial', 'imperialism', 'nationalism', 'ww1', 'russianrev', 'interwar', 'ww2', 'holocaust', 'coldwar', 'decolonization', 'modernchina', 'modernmideast', 'since1989'], url: 'https://openstax.org/details/books/world-history-volume-2' }
  ],
  us: [
    { title: 'The American Yawp', by: 'Joseph Locke, Ben Wright and three hundred historians', note: 'A free college textbook, with a reader of original documents that you can use in class.', url: 'https://www.americanyawp.com/' },
    { title: 'These Truths', by: 'Jill Lepore', note: 'One volume from 1492 to 2016, held together by a question: has the country lived up to its words?' },
    { title: '1491', by: 'Charles C. Mann', note: 'The Americas before Columbus: more people, more cities and more farming than you were taught.', topics: ['precontact'] },
    { title: 'American Slavery, American Freedom', by: 'Edmund S. Morgan', note: 'How Virginia came to have both. Half a century old, and still the place to begin.', topics: ['colonies', 'slaveryroots', 'revolution'] },
    { title: 'What Hath God Wrought', by: 'Daniel Walker Howe', note: 'From 1815 to 1848: canals, telegraphs, revivals and removals.', topics: ['jackson', 'removal', 'marketrev', 'reform', 'westward'] },
    { title: 'Battle Cry of Freedom', by: 'James M. McPherson', note: 'The best single volume on the Civil War. The first shot is fired after nearly 300 pages, and you will know why.', topics: ['sectional', 'civilwar'] },
    { title: 'Reconstruction: America’s Unfinished Revolution', by: 'Eric Foner', note: 'The book that changed how the period is taught. There is a short version.', topics: ['reconstruction', 'jimcrow'] },
    { title: 'The Warmth of Other Suns', by: 'Isabel Wilkerson', note: 'Three people among six million who left the South.', topics: ['jimcrow', 'twenties', 'homefront', 'civilrights'] },
    { title: 'Parting the Waters', by: 'Taylor Branch', note: 'The civil rights movement from 1954 to 1963, day by day.', topics: ['civilrights', 'sixties'] },
    { title: 'Historical Thinking and Other Unnatural Acts', by: 'Sam Wineburg', note: 'What historians do with a document, and what students do. For anyone who will teach history.' }
  ],
  civics: [
    { title: 'The Federalist Papers', by: 'Alexander Hamilton, James Madison and John Jay', note: 'Begin with numbers 10, 51 and 78. Free online.', topics: ['constitution', 'federalism', 'courts', 'congress', 'presidency'], url: 'https://avalon.law.yale.edu/subject_menus/fed.asp' },
    { title: 'American Government', by: 'OpenStax', note: 'A free college textbook.', url: 'https://openstax.org/details/books/american-government-3e' },
    { title: 'America’s Constitution: A Biography', by: 'Akhil Reed Amar', note: 'Goes through the document line by line and asks why each line is there.', topics: ['billofrights', 'amendments', 'courts', 'congress'] },
    { title: 'The Righteous Mind', by: 'Jonathan Haidt', note: 'Why good people disagree about politics. It will help you talk with those who do not vote as you do.', topics: ['ideologies', 'parties', 'democracy'] },
    { title: 'The Economy', by: 'CORE Econ', note: 'A free modern textbook that starts from real questions such as inequality and innovation.', topics: ['opportunity', 'supplydemand', 'marketfailure', 'inequality', 'gametheory', 'gdp', 'inflation'], url: 'https://www.core-econ.org/the-economy/' },
    { title: 'Naked Economics', by: 'Charles Wheelan', note: 'The whole of a first course without a single graph.', topics: ['supplydemand', 'marketfailure', 'trade', 'centralbanks', 'fiscal'] },
    { title: 'Why Nations Fail', by: 'Daron Acemoglu and James A. Robinson', note: 'Institutions make countries rich or poor, say the authors, who shared a Nobel Prize for the idea. Geographers do not all agree.', topics: ['inequality', 'democracy', 'gdp'] },
    { title: 'The Worldly Philosophers', by: 'Robert L. Heilbroner', note: 'Smith, Marx, Keynes and the rest as people, with their odd habits.', topics: ['econthinkers', 'ideologies'] }
  ],
  physics: [
    { title: 'The Feynman Lectures on Physics', by: 'Richard Feynman, Robert Leighton and Matthew Sands', note: 'Free online. You know enough to enjoy them. Begin with chapters 1 to 4 and 46.', url: 'https://www.feynmanlectures.caltech.edu/' },
    { title: 'The Feynman Lectures, volume I, chapters 8 and 9', by: 'Richard Feynman, Robert Leighton and Matthew Sands', note: 'Read these two before any other book about motion. Chapter 8 builds speed and distance out of small steps, and chapter 9 moves a planet around the Sun in small steps of time, with arithmetic. Free online.', topics: ['kinematics', 'newton'], url: 'https://www.feynmanlectures.caltech.edu/I_08.html' },
    { title: 'The Theoretical Minimum', by: 'Leonard Susskind and George Hrabovsky', note: 'Real physics with the real mathematics, and nothing else. Wait until you are comfortable with derivatives.', topics: ['kinematics', 'newton', 'energy', 'momentum'] },
    { title: 'Black Holes and Time Warps', by: 'Kip Thorne', note: 'Relativity by one of the people who later caught gravitational waves.', topics: ['relativity', 'generalrel', 'gravity'] },
    { title: 'Something Deeply Hidden', by: 'Sean Carroll', note: 'What quantum mechanics might mean. It argues for one answer, and says so.', topics: ['quantum'] },
    { title: 'The Making of the Atomic Bomb', by: 'Richard Rhodes', note: 'Physics, politics and conscience. One of the best books about anything.', topics: ['nuclear', 'particles'] },
    { title: 'Waves in an Impossible Sea', by: 'Matt Strassler', note: 'What particles are, and what the Higgs field really does, by a physicist who refuses to simplify too much (2024).', topics: ['particles', 'quantum'] },
    { title: 'Chaos', by: 'James Gleick', note: 'How a new science got started at the edges of the old ones.', topics: ['chaos', 'fluids'] }
  ],
  chem: [
    { title: 'Chemistry: A Very Short Introduction', by: 'Peter Atkins', note: 'What the subject is about, by the author of its best-known textbooks.' },
    { title: 'Napoleon’s Buttons', by: 'Penny Le Couteur and Jay Burreson', note: 'Seventeen molecules that changed history. Splendid for lessons that join your two fields.', topics: ['organic', 'polymers', 'bonding', 'biochem'] },
    { title: 'Uncle Tungsten', by: 'Oliver Sacks', note: 'A boy discovers chemistry in wartime London.', topics: ['periodic', 'redox', 'atoms'] },
    { title: 'The Periodic Table', by: 'Primo Levi', note: 'Twenty-one elements and one life, in and out of Auschwitz. By a chemist and a great writer.', topics: ['periodic', 'moles'] },
    { title: 'Chemistry 2e', by: 'OpenStax', note: 'A free textbook to look things up in.', url: 'https://openstax.org/details/books/chemistry-2e' }
  ],
  earth: [
    { title: 'Timefulness', by: 'Marcia Bjornerud', note: 'How thinking like a geologist changes your idea of time.', topics: ['geotime', 'rocks', 'tectonics', 'climatechange'] },
    { title: 'The Story of Earth', by: 'Robert M. Hazen', note: 'The first 4.5 billion years. Rocks and life have shaped each other.', topics: ['geotime', 'rocks', 'interior', 'tectonics'] },
    { title: 'The Big Ones', by: 'Lucy Jones', note: 'Earthquakes, floods and eruptions, and what people did next. Science and history in one.', topics: ['quakes', 'weather'] },
    { title: 'The Ends of the World', by: 'Peter Brannen', note: 'The five mass extinctions, with field trips.', topics: ['climate', 'climatechange', 'oceans', 'geotime'] },
    { title: 'Cosmos', by: 'Carl Sagan', note: 'Dated in places, and still the best invitation.', topics: ['solarsystem', 'stars', 'galaxies', 'spaceflight'] },
    { title: 'The First Three Minutes', by: 'Steven Weinberg', note: 'The Big Bang by a Nobel Prize winner who does not talk down to you.', topics: ['cosmology'] },
    { title: 'Astronomy 2e', by: 'OpenStax', note: 'Free, thorough and well illustrated.', topics: ['seasons', 'moon', 'solarsystem', 'stars', 'galaxies', 'cosmology', 'exoplanets'], url: 'https://openstax.org/details/books/astronomy-2e' }
  ],
  life: [
    { title: 'Your Inner Fish', by: 'Neil Shubin', note: 'Your body as a record of 3.5 billion years, by the man who found *Tiktaalik*.', topics: ['evolution', 'lifehistory', 'humanevolution', 'skeleton'] },
    { title: 'The Gene', by: 'Siddhartha Mukherjee', note: 'From Mendel’s peas to CRISPR, with the ugly parts left in.', topics: ['heredity', 'dna', 'biotech'] },
    { title: 'I Contain Multitudes', by: 'Ed Yong', note: 'The microbes in you, and why most of them are not enemies.', topics: ['microbes', 'immunity', 'digestion'] },
    { title: 'An Immense World', by: 'Ed Yong', note: 'What the world is like to a bat, a tick or an elephant.', topics: ['animals', 'behavior', 'nerves'] },
    { title: 'The Selfish Gene', by: 'Richard Dawkins', note: 'From 1976, and still the clearest account of how selection works. Biologists still argue with it.', topics: ['evolution', 'behavior'] },
    { title: 'The Vital Question', by: 'Nick Lane', note: 'Why is life the way it is? Lane’s answer is energy: life began at vents on the sea floor, and the power of mitochondria made complex cells possible. Other scientists dispute both. Hard and thrilling.', topics: ['cells', 'photosynthesis', 'lifehistory'] },
    { title: 'The Emperor of All Maladies', by: 'Siddhartha Mukherjee', note: 'A biography of cancer. Get the updated edition of 2025, which has four new chapters.', topics: ['cancer', 'trials'] },
    { title: 'Biology 2e', by: 'OpenStax', note: 'A free college textbook.', url: 'https://openstax.org/details/books/biology-2e' }
  ],
  mind: [
    { title: 'Make It Stick', by: 'Peter Brown, Henry Roediger and Mark McDaniel', note: 'How to study, from the people who did the experiments.', topics: ['memory', 'education'] },
    { title: 'Why Don’t Students Like School?', by: 'Daniel T. Willingham', note: 'What cognitive science can tell a teacher, and what it cannot.', topics: ['education', 'memory'] },
    { title: 'Being You', by: 'Anil Seth', note: 'What we see is the brain’s best guess, says this neuroscientist, and so is the feeling of being someone. Clear and lively, but it is one theory of consciousness among several.', topics: ['perception', 'consciousness'] },
    { title: 'Thinking, Fast and Slow', by: 'Daniel Kahneman', note: 'A classic. Take chapters 3 (tired willpower, hungry judges) and 4 (priming) with caution. Much in them did not hold up, and the author later said of the priming chapter that he had put too much faith in small studies.', topics: ['biases', 'perception'] },
    { title: 'When Brains Dream', by: 'Antonio Zadra and Robert Stickgold', note: 'Two sleep researchers on what dreams are, where they come from and what they may be for. They have a theory of their own, and do not claim that it is proven.', topics: ['consciousness'] },
    { title: 'The Man Who Mistook His Wife for a Hat', by: 'Oliver Sacks', note: 'What broken minds show about whole ones. Read it as stories and not as evidence: in private papers reported in 2025, Sacks wrote of his “lies” and “falsification,” and named the chapter “The Twins” as the worst example.', topics: ['perception', 'memory', 'consciousness'] },
    { title: 'Behave', by: 'Robert Sapolsky', note: 'Why did you do that? He begins one second before the act and goes back to evolution. He is at his best on hormones and the brain. Check every experiment from social psychology and every small brain-scan study before you pass it on, because many did not hold up.', topics: ['emotion', 'conformity', 'childhood', 'personality'] },
    { title: 'Psychology 2e', by: 'OpenStax', note: 'A free college textbook. It covers emotion, childhood, personality and conformity, and explains the trouble with famous experiments that failed when others repeated them.', topics: ['emotion', 'conformity', 'childhood', 'personality'], url: 'https://openstax.org/details/books/psychology-2e' },
    { title: 'The Indo-Europeans Rediscovered', by: 'J. P. Mallory', note: 'Who spoke the ancestor of English, Russian and Hindi, and where? An archaeologist follows 250 years of argument up to the newest work on ancient DNA. From 2025.', topics: ['langfamilies'] },
    { title: 'Three Stones Make a Wall', by: 'Eric H. Cline', note: 'The story of archaeology, from amateurs with shovels to the science of today, by a man with more than thirty seasons in the field. It also tells you how archaeologists know where to dig and how old a thing is.', topics: ['archaeology'] },
    { title: 'Word Origins and How We Know Them', by: 'Anatoly Liberman', note: 'How etymologists find out where a word comes from, and what can go wrong, told by one of them. It repays slow reading.', topics: ['etymology'] },
    { title: 'The Horse, the Wheel, and Language', by: 'David W. Anthony', note: 'How the ancestor of English, Russian and Hindi spread from the grasslands north of the Black Sea. A classic from 2007, reissued in 2026, but written before the great studies of ancient DNA. They confirmed a great migration into Europe, larger than he had assumed. Whether the migrants rode horses is disputed.', topics: ['langfamilies', 'archaeology', 'etymology'] },
    { title: 'The Language Instinct', by: 'Steven Pinker', note: 'Language as biology. Then read Daniel Everett’s *Language: The Cultural Tool* for the other side.', topics: ['linguistics'] }
  ],
  ideas: [
    { title: 'The Problems of Philosophy', by: 'Bertrand Russell', note: 'Short, clear and free. More than a century old and still a good first step.', topics: ['knowledge', 'modernphil'], url: 'https://www.gutenberg.org/ebooks/5827' },
    { title: 'Sophie’s World', by: 'Jostein Gaarder', note: 'The history of Western philosophy, disguised as a novel.', topics: ['greekphil', 'modernphil', 'existentialism'] },
    { title: 'Justice', by: 'Michael Sandel', note: 'Cannibal sailors, trolleys and price gouging. His lectures are free online too.', topics: ['ethics'] },
    { title: 'Meditations', by: 'Marcus Aurelius', note: 'A Roman emperor’s notes to himself. Gregory Hays’s translation reads like today’s English.', topics: ['stoics'] },
    { title: 'The Structure of Scientific Revolutions', by: 'Thomas S. Kuhn', note: 'The book that gave us *paradigm shift*. A science teacher should have an opinion about it.', topics: ['sciencephil'] },
    { title: 'The World’s Religions', by: 'Huston Smith', note: 'Each faith at its best, as its believers see it.', topics: ['judaism', 'christianity', 'islam', 'hinduism', 'buddhism', 'chinesephil', 'otherfaiths'] },
    { title: 'Mythos', by: 'Stephen Fry', note: 'The Greek myths as gossip.', topics: ['greekmyth'] },
    { title: 'Stanford Encyclopedia of Philosophy', by: 'hundreds of philosophers', note: 'Free, reliable and kept up to date. Read the first section of an entry and stop when it gets steep.', url: 'https://plato.stanford.edu/' }
  ],
  arts: [
    { title: 'The Story of Art', by: 'E. H. Gombrich', note: 'Still the best first book. It is thin outside Europe and says almost nothing about women. Add Katy Hessel’s *The Story of Art Without Men*.', topics: ['ancientart', 'renaissanceart', 'baroque', 'impressionism', 'modernart', 'architecture'] },
    { title: 'Smarthistory', by: 'hundreds of art historians', note: 'Free short films in which two people stand before a work and talk about what they see.', topics: ['ancientart', 'renaissanceart', 'asianart', 'africanart', 'modernart', 'impressionism', 'architecture'], url: 'https://smarthistory.org/' },
    { title: 'Ways of Seeing', by: 'John Berger', note: 'One evening’s reading that will annoy you in useful ways.', topics: ['photography', 'modernart'] },
    { title: 'The Rest Is Noise', by: 'Alex Ross', note: 'The twentieth century through its classical music. Listen as you read.', topics: ['romantic'] },
    { title: 'The Music Instinct', by: 'Philip Ball', note: 'Melody, harmony and rhythm, and what the brain makes of them, from Bach and nursery rhymes to heavy rock.', topics: ['harmony'] },
    { title: 'Major Labels', by: 'Kelefa Sanneh', note: 'Fifty years of popular music in seven genres, from rock and R&B to hip-hop.', topics: ['popular'] },
    { title: 'Can’t Stop Won’t Stop', by: 'Jeff Chang', note: 'How hip-hop rose from the rubble of the Bronx, told with the people who were there.', topics: ['popular'] },
    { title: 'Sweet Soul Music', by: 'Peter Guralnick', note: 'Ray Charles, Otis Redding, Aretha Franklin and the South of the civil rights years.', topics: ['popular'] },
    { title: 'The Metamorphosis', by: 'Franz Kafka', note: 'A salesman wakes up as a giant insect and worries about missing his train. Short enough for one evening.', topics: ['modernism'], url: 'https://www.gutenberg.org/ebooks/5200' },
    { title: 'The Most Dangerous Book', by: 'Kevin Birmingham', note: 'How Joyce’s *Ulysses* was written, banned and finally cleared in court. A good way in.', topics: ['modernism'] },
    { title: 'How to Listen to Jazz', by: 'Ted Gioia', note: 'Exactly what it says.', topics: ['jazz'] },
    { title: 'This Is Shakespeare', by: 'Emma Smith', note: 'Twenty plays, and why their gaps are the best part.', topics: ['shakespeare', 'tragedy', 'theater'] },
    { title: 'How to Read Literature Like a Professor', by: 'Thomas C. Foster', note: 'When is a meal more than a meal? Useful, light and quotable.', topics: ['novel', 'poetry', 'modernism', 'americanlit', 'epic'] }
  ],
  tech: [
    { title: 'How the World Really Works', by: 'Vaclav Smil', note: 'Food, steel, cement and ammonia. An antidote to easy optimism and easy despair.', topics: ['engines', 'fertilizer', 'renewables', 'manufacturing', 'materials'] },
    { title: 'Code', by: 'Charles Petzold', note: 'Builds a computer in your head, starting with a flashlight.', topics: ['computers', 'algorithms', 'internet'] },
    { title: 'Stuff Matters', by: 'Mark Miodownik', note: 'Concrete, chocolate, steel and paper, by a man who loves them.', topics: ['materials', 'manufacturing'] },
    { title: 'Structures: Or Why Things Don’t Fall Down', by: 'J. E. Gordon', note: 'Bridges, bones and dresses cut on the bias. Witty and wise.', topics: ['structures', 'materials'] },
    { title: 'Longitude', by: 'Dava Sobel', note: 'A carpenter, a clock and the greatest puzzle of the age. Historians have added some shades of gray since.', topics: ['navigation', 'measurement'] },
    { title: 'The Alchemy of Air', by: 'Thomas Hager', note: 'Fertilizer, explosives and two men who changed the world and were destroyed by it.', topics: ['fertilizer'] },
    { title: 'Chip War', by: 'Chris Miller', note: 'How a sliver of silicon became the center of world politics.', topics: ['chips'] },
    { title: 'Artificial Intelligence: A Guide for Thinking Humans', by: 'Melanie Mitchell', note: 'What such systems do and do not understand. The field has moved fast since, and the questions have not.', topics: ['ai', 'algorithms'] }
  ]
});

/* L: a lesson, D: a set of places to learn on the blank map, S: a math skill (see maths-2.js). */
Object.assign(PM.programs, {
  geo: [
    { name: 'The shape of the world', note: 'Why maps lie, why deserts are where they are, and the first places on the blank map.', items: ['L:flatmap', 'D:south-america', 'L:deserts', 'D:north-africa', 'D:deserts-plains', 'L:twosides', 'D:mountains', 'D:north-central-america'] },
    { name: 'Asia, where most people live', note: 'Half of humanity, and the wind that feeds it.', items: ['L:everybody', 'D:south-asia', 'L:monsoon', 'D:southeast-asia', 'D:east-asia', 'D:central-asia'] },
    { name: 'The crossroads', note: 'Oil, holy cities and the narrow places that everything must pass.', items: ['D:levant-iran', 'D:arabia', 'L:narrows', 'D:chokepoints', 'D:seas'] },
    { name: 'Africa', note: 'Fifty-four countries, and how their borders really came about.', items: ['L:rulerlines', 'D:west-africa-1', 'D:west-africa-2', 'D:east-africa', 'D:central-africa', 'D:southern-africa'] },
    { name: 'Europe', note: 'Small, crowded and cut up into some 45 countries, with far fewer languages than you might expect.', items: ['D:west-europe', 'L:tongues', 'D:east-europe', 'D:nordic', 'D:balkans', 'D:mediterranean'] },
    { name: 'The United States', note: 'The states on a blank map, and why cities stand where they do.', items: ['L:whycity', 'D:us-northeast', 'D:us-south-atlantic', 'D:us-midwest', 'D:us-south-central', 'D:us-plains', 'D:us-west', 'D:rivers-west'] },
    { name: 'People, rivers and islands', note: 'How populations grow and shrink, and the last blank corners of the map.', items: ['L:hump', 'D:rivers-east', 'D:caribbean', 'D:oceania'] }
  ],
  world: [
    { name: 'Beginnings', note: 'Farming, writing and the first great collapse.', items: ['L:bargain', 'L:receipts', 'L:collapse'] },
    { name: 'The classical world', note: 'Two empires at the two ends of Eurasia.', items: ['L:romehan'] },
    { name: 'The connected world', note: 'How goods, ideas and germs moved before Columbus.', items: ['L:silk', 'L:translators', 'L:mongolpeace', 'L:maligold', 'L:wages'] },
    { name: 'The world joined up', note: 'What the crossing of the Atlantic did on both sides.', items: ['L:crossing'] },
    { name: 'Revolutions', note: 'Freedom in Haiti and coal in Lancashire.', items: ['L:haiti', 'L:divergence'] },
    { name: 'The twentieth century', note: 'How a war began, how a democracy ended and how a country was cut in two.', items: ['L:july1914', 'L:weimar', 'L:fiveweeks'] }
  ],
  us: [
    { name: 'Before the United States', note: 'A city that nobody told you about, and the origins of American slavery.', items: ['L:cahokia', 'L:bacon'] },
    { name: 'Making a nation', note: 'Why the Constitution was written, and what cotton and canals did to the country.', items: ['L:shays', 'L:canalgin'] },
    { name: 'The Civil War era', note: 'What the war was about, and what was won and lost afterward.', items: ['L:disunion', 'L:reconstruct'] },
    { name: 'The modern United States', note: 'Six million people move north, and a law changes the country.', items: ['L:sixmillion', 'L:act1964'] }
  ],
  civics: [
    { name: 'American government', note: 'Who has the last word, and who counts the votes.', items: ['L:marbury', 'L:ballots'] },
    { name: 'How markets work', note: 'Two ideas that surprise people, with their limits.', items: ['L:lawyer', 'L:rentcap'] },
    { name: 'How economies move', note: 'Inflation, and the people whose job it is to stop it.', items: ['L:volcker'] }
  ],
  physics: [{ name: 'Deeper physics', note: 'You know the laws. These are about why they hold.', items: ['L:arrow', 'L:noether'] }],
  chem: [{ name: 'Deeper chemistry', note: 'Beyond the course that you will teach.', items: ['L:gold'] }],
  earth: [{ name: 'Sky and deep time', note: 'Three answers that took centuries: the dark night, the age of the Earth and the greenhouse.', items: ['L:darksky', 'L:patterson', 'L:greenhouse'] }],
  life: [{ name: 'Deeper biology', note: 'Chance as a force in evolution.', items: ['L:drift'] }],
  mind: [{ name: 'How we learn', note: 'Useful for you now, and for your students later.', items: ['L:remember'] }],
  ideas: [{ name: 'Thinking about thinking', items: ['L:iknow'] }],
  arts: [{ name: 'Hearing and seeing', note: 'Two places where art and mathematics meet.', items: ['L:piano', 'L:vanishing'] }],
  tech: [{ name: 'Secrets in public', note: 'The arithmetic that keeps your messages private, and the ways around it.', items: ['L:secrets'] }]
});
