import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';
import fullGradeQuestionBanks from './gradeQuestionBanks.json';
import studyBuddyLogo from './study-buddy-logo.jpeg';

const env = import.meta.env;
const supabaseUrl = env.VITE_SUPABASE_URL;
// Supabase accepts either the newer publishable key or the legacy anon/public key.
const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } })
  : null;
const scopedKey = (key, scope) => scope === 'guest' ? key : `${key}-${scope}`;
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const load = (k,f) => { try { const v=localStorage.getItem(k); return v===null?f:JSON.parse(v); } catch { return f; } };
const save = (k,v) => localStorage.setItem(k,JSON.stringify(v));
const questions = {
 Math:[['What is 8 × 7?',['54','56','64'],1],['What is 144 ÷ 12?',['10','11','12'],2],['What is 25% of 80?',['15','20','25'],1],['What is 9 squared?',['18','72','81'],2],['What is 3/4 as a decimal?',['0.25','0.5','0.75'],2]],
 Trivia:[['Which ocean is the largest?',['Atlantic','Pacific','Indian'],1],['How many sides does a hexagon have?',['5','6','8'],1],['Which planet is known as the Red Planet?',['Mars','Venus','Jupiter'],0],['What is the capital of Japan?',['Seoul','Tokyo','Beijing'],1],['How many minutes are in an hour?',['30','60','100'],1]],
 Spelling:[['Which spelling is correct?',['Necessary','Neccessary','Necesary'],0],['Which spelling is correct?',['Definately','Definitely','Definitly'],1],['Which spelling is correct?',['Separate','Seperate','Seperrate'],0],['Which spelling is correct?',['Beginning','Begining','Begginning'],0],['Which spelling is correct?',['Friend','Freind','Frend'],0]],
 Science:[['What gas do plants take in?',['Oxygen','Carbon dioxide','Helium'],1],['What is H₂O?',['Salt','Water','Hydrogen'],1],['Which force pulls objects toward Earth?',['Gravity','Friction','Magnetism'],0],['What is the center of an atom called?',['Cell','Nucleus','Orbit'],1],['How many legs does an insect have?',['4','6','8'],1]]
};

const gradeQuestionBanks = {
  '1-3': {
    Math:[['What is 6 + 7?',['11','12','13'],2],['What is 10 - 4?',['5','6','7'],1],['Which number is even?',['7','8','9'],1],['How many sides does a triangle have?',['3','4','5'],0],['What is 5 + 5?',['8','10','12'],1],['Which is greater?',['14','12','10'],0],['What is 2 + 3 + 1?',['5','6','7'],1]],
    Trivia:[['Which animal lays eggs?',['Dog','Chicken','Cat'],1],['How many days are in a week?',['5','7','9'],1],['Which season is usually the coldest?',['Winter','Summer','Spring'],0],['What do bees make?',['Milk','Honey','Bread'],1],['Which is a planet?',['Mars','Moon','Cloud'],0],['What do plants need from the Sun?',['Light','Plastic','Sand'],0],['Which ocean animal has eight arms?',['Octopus','Dolphin','Turtle'],0]],
    Spelling:[['Which word is spelled correctly?',['Frend','Friend','Freind'],1],['Which word is spelled correctly?',['Because','Becaus','Beacause'],0],['Which word is spelled correctly?',['Littel','Little','Litle'],1],['Which word is spelled correctly?',['School','Skool','Scool'],0],['Which word is spelled correctly?',['People','Peaple','Peopel'],0],['Which word is spelled correctly?',['Happy','Hapy','Happey'],0],['Which word is spelled correctly?',['Animal','Animel','Anamal'],0]],
    Science:[['What do plants grow from?',['Seeds','Rocks','Clouds'],0],['Which part of the body helps you see?',['Ears','Eyes','Knees'],1],['What do humans breathe in to live?',['Oxygen','Smoke','Steam'],0],['Which is a source of light?',['The Sun','A book','A shoe'],0],['What is frozen water called?',['Ice','Rain','Fog'],0],['Which animal is a mammal?',['Whale','Frog','Ant'],0],['What do roots take in from soil?',['Water','Plastic','Glass'],0]]
  },
  '4-6': {
    Math:[['What is 9 × 8?',['64','72','81'],1],['What is 3/4 of 20?',['10','15','18'],1],['What is 25% of 60?',['12','15','20'],1],['What is 144 ÷ 12?',['10','11','12'],2],['What is the perimeter of a 5 by 3 rectangle?',['8','15','16'],2],['What is 2.5 + 1.75?',['4.15','4.25','4.5'],1],['What is 7 squared?',['14','42','49'],2]],
    Trivia:[['Which continent is the Sahara Desert in?',['Africa','Asia','Europe'],0],['What is the largest ocean?',['Atlantic','Pacific','Indian'],1],['How many sides does a hexagon have?',['5','6','8'],1],['What is the capital of Japan?',['Seoul','Tokyo','Beijing'],1],['Which instrument measures temperature?',['Barometer','Thermometer','Compass'],1],['Which direction does the Sun appear to rise from?',['East','West','North'],0],['What is the main language of Brazil?',['Spanish','Portuguese','French'],1]],
    Spelling:[['Which spelling is correct?',['Necessary','Neccessary','Necesary'],0],['Which spelling is correct?',['Separate','Seperate','Seperrate'],0],['Which spelling is correct?',['Beginning','Begining','Begginning'],0],['Which spelling is correct?',['Library','Libary','Librery'],0],['Which spelling is correct?',['Favorite','Favrite','Favourit'],0],['Which spelling is correct?',['Surprise','Suprise','Surprize'],0],['Which spelling is correct?',['Different','Diffrent','Differant'],0]],
    Science:[['What gas do plants take in?',['Oxygen','Carbon dioxide','Helium'],1],['What force pulls objects toward Earth?',['Gravity','Friction','Magnetism'],0],['What is H₂O?',['Salt','Water','Hydrogen'],1],['What is the center of an atom called?',['Cell','Nucleus','Orbit'],1],['Which state of matter has a fixed shape?',['Solid','Liquid','Gas'],0],['What process lets plants make food using sunlight?',['Photosynthesis','Evaporation','Condensation'],0],['Which organ pumps blood?',['Lungs','Heart','Stomach'],1]]
  },
  '7-9': {
    Math:[['Solve: 3x + 5 = 20.',['x = 3','x = 5','x = 8'],1],['What is √169?',['11','12','13'],2],['What is 15% of 240?',['24','36','48'],1],['Simplify 3(2x + 4).',['6x + 4','6x + 12','5x + 12'],1],['What is the slope between (0,2) and (2,6)?',['2','3','4'],0],['What is 2⁵?',['16','25','32'],2],['A triangle has angles 50° and 60°. What is the third angle?',['60°','70°','80°'],1]],
    Trivia:[['Which document begins with “We the People”?',['U.S. Constitution','Declaration of Independence','Bill of Rights'],0],['Which layer of Earth is liquid?',['Inner core','Outer core','Crust'],1],['What is the process of a government dividing power among branches called?',['Federalism','Separation of powers','Judicial review'],1],['Which civilization developed cuneiform?',['Sumerians','Maya','Romans'],0],['What is the chemical symbol for potassium?',['P','Po','K'],2],['Which movement describes tectonic plates moving apart?',['Convergent','Divergent','Transform'],1],['What is the main function of red blood cells?',['Carry oxygen','Fight infection','Digest food'],0]],
    Spelling:[['Which spelling is correct?',['Accommodate','Acommodate','Accomodate'],0],['Which spelling is correct?',['Privilege','Privelege','Priviledge'],0],['Which spelling is correct?',['Occurrence','Occurence','Ocurrence'],0],['Which spelling is correct?',['Conscience','Concience','Consciense'],0],['Which spelling is correct?',['Independent','Independant','Independet'],0],['Which spelling is correct?',['Recommend','Reccomend','Recomend'],0],['Which spelling is correct?',['Environment','Enviroment','Envirornment'],0]],
    Science:[['Which particles have a negative electric charge?',['Protons','Neutrons','Electrons'],2],['What is the chemical formula for table salt?',['NaCl','H₂O','CO₂'],0],['Which cell structure contains most genetic material?',['Nucleus','Ribosome','Cell membrane'],0],['What type of energy is stored in a stretched spring?',['Chemical','Elastic potential','Thermal'],1],['What is the speed of an object calculated from?',['Distance ÷ time','Time ÷ distance','Mass × volume'],0],['Which gas is most abundant in Earth’s atmosphere?',['Oxygen','Nitrogen','Carbon dioxide'],1],['What is a change from liquid to gas called?',['Condensation','Evaporation','Freezing'],1]]
  },
  '10-12': {
    Math:[['Solve: 2x² - 8 = 0.',['x = ±2','x = ±4','x = 2 only'],0],['What is the derivative of x³?',['x²','3x²','3x'],1],['What is the slope of y = -4x + 7?',['7','4','-4'],2],['Simplify (x²)(x⁵).',['x⁷','x¹⁰','2x⁷'],0],['What is sin(30°)?',['1/2','√2/2','1'],0],['What is the mean of 4, 7, 9, and 12?',['8','8.5','9'],1],['If f(x)=2x-3, what is f(6)?',['6','9','12'],1]],
    Trivia:[['Which economic measure tracks the average change in prices over time?',['CPI','GDP','Unemployment rate'],0],['Which treaty formally ended World War I between Germany and the Allied Powers?',['Treaty of Versailles','Treaty of Paris','Treaty of Tordesillas'],0],['What does DNA stand for?',['Deoxyribonucleic acid','Ribonucleic acid','Deoxygenated nitrogen acid'],0],['Which branch interprets laws in the U.S. federal government?',['Executive','Judicial','Legislative'],1],['What is the primary role of the mitochondria?',['Produce usable cellular energy','Store genetic information','Build cell walls'],0],['Which philosopher wrote The Republic?',['Aristotle','Plato','Socrates'],1],['What is opportunity cost?',['The next-best alternative given up','The total money earned','A fixed business expense'],0]],
    Spelling:[['Which spelling is correct?',['Maneuver','Manuever','Maneuvre'],0],['Which spelling is correct?',['Conscientious','Consciencious','Conscientous'],0],['Which spelling is correct?',['Entrepreneur','Entreprenur','Enterpreneur'],0],['Which spelling is correct?',['Miscellaneous','Miscellanous','Miscelaneous'],0],['Which spelling is correct?',['Perseverance','Perserverance','Perseverence'],0],['Which spelling is correct?',['Acknowledgment','Aknowledgment','Acknowledgemant'],0],['Which spelling is correct?',['Millennium','Millenium','Milennium'],0]],
    Science:[['Which law relates pressure and volume at constant temperature?',['Boyle’s law','Ohm’s law','Kepler’s law'],0],['What is the approximate pH of a neutral solution at 25°C?',['5','7','9'],1],['Which process produces most ATP in aerobic respiration?',['Glycolysis','Oxidative phosphorylation','Fermentation'],1],['What is the SI unit of force?',['Joule','Watt','Newton'],2],['Which molecule carries amino acids to a ribosome?',['tRNA','mRNA','DNA'],0],['What is the value of Avogadro’s constant approximately?',['6.02 × 10²³','3.00 × 10⁸','9.81'],0],['Which type of bond involves sharing electron pairs?',['Ionic','Covalent','Metallic'],1]]
  }
};
const gradeBand = grade => grade<=3?'1-3':grade<=6?'4-6':grade<=9?'7-9':'10-12';
const shuffled = list => [...list].sort(()=>Math.random()-.5);
const makeGameLesson = (subject, grade, repeat=false, previous=[]) => {
 const gradeKey = String(grade || 6);
 const rawPool = fullGradeQuestionBanks[gradeKey]?.[subject];
 const pool = rawPool?.length
   ? rawPool.map(([question, correct, options]) => [question, options, options.indexOf(correct)])
   : (gradeQuestionBanks[gradeBand(Number(grade)||6)][subject]||gradeQuestionBanks['4-6'][subject]);
 const candidates=repeat&&previous.length?previous:shuffled(pool).slice(0,5);
 return candidates.map(q=>{const order=shuffled(q[1].map((_,i)=>i));return [q[0],order.map(i=>q[1][i]),order.indexOf(q[2])];});
};

// Curated, topic-specific boss question sets. Each battle draws ten questions from the selected subject.
const bossTopicQuestions = {
  Mesopotamia: [
    ['Which two rivers flowed through the heart of ancient Mesopotamia?',['Nile and Amazon','Tigris and Euphrates','Indus and Ganges'],1],
    ['What does the name Mesopotamia commonly mean?',['Land between rivers','Land of mountains','Island of the sun'],0],
    ['Which civilization is especially associated with the early development of cuneiform writing?',['Sumerians','Phoenicians','Minoans'],0],
    ['What material did scribes commonly press marks into when writing cuneiform?',['Papyrus sheets','Wet clay tablets','Animal skins'],1],
    ['What was a ziggurat?',['A stepped temple tower','A type of sailboat','A royal crown'],0],
    ['Which Mesopotamian ruler is famous for a written collection of laws?',['Hammurabi','Pericles','Julius Caesar'],0],
    ['Why were the Tigris and Euphrates important to farming?',['They provided water and fertile soil','They kept all floods away','They made the climate cold'],0],
    ['Which ancient city was a major center of the Sumerian civilization?',['Uruk','Athens','Memphis'],0],
    ['What was one important use of cylinder seals in Mesopotamia?',['Marking ownership and authenticating records','Measuring rainfall','Building irrigation canals'],0],
    ['Which development helped farmers bring river water to fields?',['Irrigation canals','Steam engines','Railroads'],0]
  ],
  'Ancient Egypt': [
    ['Which river supported farming and settlement in ancient Egypt?',['Nile','Tigris','Danube'],0],
    ['What was a pharaoh?',['A ruler of ancient Egypt','A merchant ship','A type of pyramid'],0],
    ['What was the main purpose of many Egyptian pyramids?',['Royal tombs','Public markets','Lighthouses'],0],
    ['What writing system used picture symbols in ancient Egypt?',['Hieroglyphs','Cuneiform','Latin'],0],
    ['What was papyrus used for?',['Making a writing material','Building stone roads','Making metal tools'],0],
    ['Why did the Nile’s annual flooding matter?',['It left fertile soil for crops','It created mountain ranges','It stopped all travel'],0],
    ['What is a sarcophagus?',['A decorated coffin','A farming tool','A temple garden'],0],
    ['Which structure guarded the Giza pyramid complex?',['The Great Sphinx','The Colosseum','The Ishtar Gate'],0],
    ['What process was used to preserve some bodies for burial?',['Mummification','Irrigation','Weaving'],0],
    ['Which region was ruled by powerful ancient Egyptian kings and queens?',['The Nile Valley','The Iberian Peninsula','The Andes'],0]
  ],
  'Ancient Greece': [
    ['What was a Greek city-state called?',['Polis','Ziggurat','Satrapy'],0],
    ['Which city-state is associated with the development of democracy?',['Athens','Sparta','Troy'],0],
    ['Which city-state was known for its military-focused society?',['Sparta','Athens','Corinth'],0],
    ['What were the Olympic Games originally held to honor?',['Zeus','Poseidon','Apollo'],0],
    ['What type of play was a tragedy in ancient Greek theater?',['A serious drama','A sports contest','A law code'],0],
    ['Who wrote the epic poems the Iliad and the Odyssey, traditionally?',['Homer','Herodotus','Socrates'],0],
    ['What was the agora?',['A public marketplace and meeting place','A military helmet','A ship-building tool'],0],
    ['Which sea lies east of mainland Greece?',['Aegean Sea','Caribbean Sea','Baltic Sea'],0],
    ['What was the Parthenon?',['A temple on the Athenian Acropolis','A Roman arena','A Persian palace'],0],
    ['Which philosopher taught Alexander the Great?',['Aristotle','Plato','Thales'],0]
  ],
  'Roman Empire': [
    ['What was the capital city of the Roman Empire for much of its history?',['Rome','Carthage','Alexandria'],0],
    ['What was the Roman Senate?',['A political council','A farming festival','A military road'],0],
    ['What language was widely used in the western Roman Empire?',['Latin','Greek only','Sanskrit'],0],
    ['What were Roman aqueducts designed to carry?',['Water','Grain','Soldiers'],0],
    ['What was the Colosseum used for?',['Public spectacles and contests','Senate elections','Storing books'],0],
    ['Who was Julius Caesar?',['A Roman general and political leader','An Egyptian pharaoh','A Greek playwright'],0],
    ['What was the Pax Romana?',['A long period of relative peace','A Roman coin','A military formation'],0],
    ['What connected many parts of the Roman Empire?',['A network of roads','A system of railways','A chain of canals only'],0],
    ['What does “republic” describe in the context of early Rome?',['A state with elected representatives','A kingdom ruled by a pharaoh','A city ruled by priests only'],0],
    ['Which emperor is traditionally associated with making Christianity legal in the Roman Empire?',['Constantine','Nero','Trajan'],0]
  ]
};
const bosses=[{name:'Professor Dragon',emoji:'🐉',topic:'Math',intro:'Solve my number riddles!',color:'dragon'},{name:'Slime Scientist',emoji:'🧪',topic:'Science',intro:'Crack my science experiments!',color:'slime'},{name:'Robo-Rex',emoji:'🤖',topic:'Trivia',intro:'Power up your brain with trivia!',color:'robot'},{name:'Queen Bee',emoji:'🐝',topic:'Spelling',intro:'Show me your spelling skills!',color:'bee'}];
const leagues=[['Rookie',0],['Bronze',100],['Silver',250],['Gold',500],['Platinum',1000],['Diamond',2500],['Legend',5000]];
const shopItems=[
 {id:'sky',name:'Sky Blue',price:20,swatch:'#eaf3ff',description:'A clean, calm blue look.'},
 {id:'mint',name:'Mint Garden',price:35,swatch:'#e8f8ef',description:'A fresh, soft green look.'},
 {id:'sunset',name:'Soft Sunset',price:50,swatch:'#fff0e7',description:'Warm sunset colors.'},
 {id:'star',name:'Starry Night',price:75,swatch:'#eeeaff',description:'A dreamy purple night.'},
 {id:'tropical',name:'Tropical Paradise',price:180,image:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85',description:'A realistic ocean beach and turquoise water.'},
 {id:'alpine',name:'Alpine Escape',price:220,image:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',description:'Towering snowy mountain peaks.'},
 {id:'forest',name:'Forest Retreat',price:250,image:'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1600&q=85',description:'A peaceful, sunlit forest.'},
 {id:'city',name:'City Lights',price:300,image:'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1600&q=85',description:'A glowing city skyline after dark.'},
 {id:'library',name:'Grand Library',price:350,image:'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=85',description:'A beautiful, cozy library.'},
 {id:'blossom',name:'Cherry Blossom Season',price:400,image:'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1600&q=85',description:'Soft pink blossoms in spring.'},
 {id:'aurora',name:'Northern Lights',price:450,image:'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1600&q=85',description:'A colorful aurora over a night sky.'},
 {id:'space',name:'Deep Space Observatory',price:500,image:'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=85',description:'A dramatic view of distant galaxies.'}
];
const msgOf=e=>e?.message||String(e);
const companionPets=[{id:'mochi',name:'Mochi the Cat',emoji:'🐱',price:0},{id:'luna',name:'Luna the Black Cat',emoji:'🐈‍⬛',price:80},{id:'buddy',name:'Buddy the Dog',emoji:'🐶',price:100},{id:'clover',name:'Clover the Bunny',emoji:'🐰',price:100},{id:'pip',name:'Pip the Fox',emoji:'🦊',price:125},{id:'pebble',name:'Pebble the Panda',emoji:'🐼',price:150}];
const petMessages={
  mochi:[
    'Meow! Let’s tackle homework together!',
    'One page at a time — you’ve got this!',
    'Purrfect focus starts now.',
    'I’m right here cheering for you!',
    'Small steps still count. Keep going!',
    'You make studying look easy.',
    'Break time is fine… then we finish strong!',
    'Curiosity is your superpower.',
  ],
  luna:[
    'Purr-fect focus starts with one small step.',
    'Quiet paws, sharp mind.',
    'The night is calm — your brain is ready.',
    'Every assignment is just another adventure.',
    'I’m proud of how hard you’re trying.',
    'Shadow mode: activated. Let’s focus.',
    'You are smarter than you think.',
    'One more question, then a stretch!',
  ],
  buddy:[
    'Woof woof! You’ve got this!',
    'Best study buddy reporting for duty!',
    'Fetch… knowledge!',
    'Tail-wagging energy for every assignment.',
    'You’re doing amazing work today.',
    'Let’s crush this next task together!',
    'Good effort deserves a good high-five (paw).',
    'Stay loyal to your goals — I believe in you!',
  ],
  clover:[
    'Hop to it! One assignment at a time.',
    'Lucky you — progress is happening!',
    'Bounce through this worksheet!',
    'Even little hops get you far.',
    'You’re growing every single day.',
    'Carrots and correct answers — perfect combo.',
    'Keep hopping. You’re almost there!',
    'Soft paws, strong focus.',
  ],
  pip:[
    'You’re clever as a fox. Keep going!',
    'Sneaky smart moves win the day.',
    'Outfox those tricky questions!',
    'Your brain is quick — trust it.',
    'Curiosity + effort = unstoppable.',
    'Another correct answer? Classic you.',
    'Let’s outsmart this next challenge.',
    'Clever minds take smart breaks too.',
  ],
  pebble:[
    'Take it one step at a time. You’re doing great!',
    'Steady and strong — just like a panda.',
    'Bamboo-level patience wins every time.',
    'You’re rolling through these tasks!',
    'Calm mind, clear answers.',
    'I believe in your quiet strength.',
    'Progress tastes better than snacks… almost.',
    'Keep going. I’m right beside you.',
  ],
};
const pickPetMessage = (id) => {
  const list = petMessages[id] || ['You’ve got this!'];
  return list[Math.floor(Math.random() * list.length)];
};
const companionAccessories=[{id:'party-hat',name:'Party Hat',emoji:'🥳',price:20},{id:'crown',name:'Royal Crown',emoji:'👑',price:50},{id:'beanie',name:'Cozy Beanie',emoji:'🧢',price:35},{id:'bow',name:'Pink Bow',emoji:'🎀',price:25},{id:'wizard-hat',name:'Wizard Hat',emoji:'🧙',price:60},{id:'flower-crown',name:'Flower Crown',emoji:'🌼',price:40}];
function App(){
 const [session,setSession]=useState(null),[profile,setProfile]=useState(null),[authMode,setAuthMode]=useState('signin'),[role,setRole]=useState('student'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[displayName,setDisplayName]=useState(''),[grade,setGrade]=useState(()=>load('sb-grade',6)),[authMsg,setAuthMsg]=useState(''),[authBusy,setAuthBusy]=useState(false),[emailPending,setEmailPending]=useState(false);
 const [items,setItems]=useState(()=>load('sb-items',[])),[cards,setCards]=useState(()=>load('sb-cards',[])),[coins,setCoins]=useState(()=>load('sb-coins',500)),[earned,setEarned]=useState(()=>load('sb-earned',0)),[owned,setOwned]=useState(()=>load('sb-owned',['sky'])),[theme,setTheme]=useState(()=>load('sb-theme','sky')),[hideAfter,setHideAfter]=useState(()=>load('sb-hide-after','7')),[textColor,setTextColor]=useState(()=>load('sb-text-color','#18243a'));
 const [companionOwned,setCompanionOwned]=useState(()=>load('sb-companion-owned',false)),[companionEquipped,setCompanionEquipped]=useState(()=>load('sb-companion-equipped',false));
 const [ownedPets,setOwnedPets]=useState(()=>load('sb-owned-pets',load('sb-companion-owned',false)?['mochi']:[])),[selectedPet,setSelectedPet]=useState(()=>load('sb-selected-pet','mochi')),[ownedAccessories,setOwnedAccessories]=useState(()=>load('sb-owned-accessories',[])),[equippedAccessory,setEquippedAccessory]=useState(()=>load('sb-equipped-accessory','')),[petsWalk,setPetsWalk]=useState(()=>load('sb-pets-walk',false));
 const [walkSpeech,setWalkSpeech]=useState('You’ve got this!');
 const [bannerSpeech,setBannerSpeech]=useState('I’m cheering you on! Let’s do this together!');
 const [classes,setClasses]=useState([]),[memberships,setMemberships]=useState([]),[cloudAssignments,setCloudAssignments]=useState([]),[selectedClassId,setSelectedClassId]=useState(''),[className,setClassName]=useState(''),[classCode,setClassCode]=useState(''),[joinCode,setJoinCode]=useState(''),[assignmentTitle,setAssignmentTitle]=useState(''),[assignmentInstructions,setAssignmentInstructions]=useState(''),[assignmentDue,setAssignmentDue]=useState(today()),[assignmentPriority,setAssignmentPriority]=useState('Medium'),[assignmentClass,setAssignmentClass]=useState(''),[classMsg,setClassMsg]=useState('');
 const [view,setView]=useState('Planner'),[filter,setFilter]=useState('Active'),[form,setForm]=useState(false),[name,setName]=useState(''),[due,setDue]=useState(today()),[difficulty,setDifficulty]=useState('Medium'),[priority,setPriority]=useState('Medium'),[early,setEarly]=useState(0),[subject,setSubject]=useState('');
 const [gameType,setGameType]=useState('Math'),[gameQs,setGameQs]=useState([]),[gameLesson,setGameLesson]=useState([]),[gameIndex,setGameIndex]=useState(0),[gameScore,setGameScore]=useState(0),[gameDone,setGameDone]=useState(false),[gameMsg,setGameMsg]=useState('');
 const [boss,setBoss]=useState(null),[bossSubject,setBossSubject]=useState('Ancient Egypt'),[bossQs,setBossQs]=useState([]),[bossIndex,setBossIndex]=useState(0),[bossHearts,setBossHearts]=useState(3),[bossMsg,setBossMsg]=useState(''),[bossDone,setBossDone]=useState(false);
 const [minutes,setMinutes]=useState(25),[secondsLeft,setSecondsLeft]=useState(1500),[timerRunning,setTimerRunning]=useState(false),[timerFinished,setTimerFinished]=useState(false),[focusActive,setFocusActive]=useState(false),[elapsedSeconds,setElapsedSeconds]=useState(0);
 const [cardSubject,setCardSubject]=useState(''),[cardQ,setCardQ]=useState(''),[cardA,setCardA]=useState(''),[showCardForm,setShowCardForm]=useState(false),[cardIndex,setCardIndex]=useState(0),[flipped,setFlipped]=useState(false),[month,setMonth]=useState(new Date()),[selectedCalendarDay,setSelectedCalendarDay]=useState(today());
 const [loadingCloud,setLoadingCloud]=useState(false),[shopDataScope,setShopDataScope]=useState('guest');
 const accountShopScope=session?.user?.id||'guest';
 const isTeacher=profile?.role==='teacher';
 useEffect(()=>{
  if(!supabase)return;
  let alive=true;
  supabase.auth.getSession().then(({data,error})=>{if(!alive)return;if(error)setAuthMsg(msgOf(error));setSession(data?.session||null);}).catch(error=>{if(alive)setAuthMsg(msgOf(error));});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>setSession(nextSession));
  return()=>{alive=false;subscription.unsubscribe();};
 },[]);
 useEffect(()=>{
  const scope=session?.user?.id||'guest';
  setOwned(load(scopedKey('sb-owned',scope),['sky']));
  setTheme(load(scopedKey('sb-theme',scope),'sky'));
  setCompanionOwned(load(scopedKey('sb-companion-owned',scope),false));
  setCompanionEquipped(load(scopedKey('sb-companion-equipped',scope),false));
  setOwnedPets(load(scopedKey('sb-owned-pets',scope),load(scopedKey('sb-companion-owned',scope),false)?['mochi']:[]));
  setSelectedPet(load(scopedKey('sb-selected-pet',scope),'mochi'));
  setOwnedAccessories(load(scopedKey('sb-owned-accessories',scope),[]));
  setEquippedAccessory(load(scopedKey('sb-equipped-accessory',scope),''));
  setPetsWalk(load(scopedKey('sb-pets-walk',scope),false));
  setShopDataScope(scope);
 },[session?.user?.id]);
 useEffect(()=>{
  if(!session){setProfile(null);setClasses([]);setMemberships([]);setCloudAssignments([]);return;}
  let cancelled=false;
  (async()=>{
   try{
    let {data:p,error}=await supabase.from('profiles').select('*').eq('id',session.user.id).maybeSingle();
    if(error)throw error;
    if(!p){
     const role0=session.user.app_metadata?.role==='teacher'?'teacher':'student';
     const {data:newP,error:insertError}=await supabase.from('profiles').insert({id:session.user.id,display_name:session.user.user_metadata?.display_name||session.user.email,role:role0}).select().single();
     if(insertError)throw insertError;
     p=newP;
    }
    if(cancelled)return;
    setProfile(p);
    const savedGrade=Number(session.user.user_metadata?.grade||load('sb-grade',6));
    setGrade(savedGrade);
   }catch(error){if(!cancelled){setProfile(null);setAuthMsg(`Signed in, but the account profile could not be loaded: ${msgOf(error)}`);}}
  })();
  return()=>{cancelled=true;};
 },[session]);
 const refreshCloud=async()=>{if(!supabase||!session)return;setLoadingCloud(true);setClassMsg('');try{let allClasses=[];let memberships0=[];if(profile?.role==='teacher'){const {data,error}=await supabase.from('classes').select('id,name,join_code,teacher_id').eq('teacher_id',session.user.id).order('created_at');if(error)throw new Error(`Could not load your classrooms: ${msgOf(error)}`);allClasses=data||[];}else{const {data:memberRows,error:memberError}=await supabase.from('class_members').select('class_id,joined_at').eq('student_id',session.user.id);if(memberError)throw new Error(`Could not load joined classes: ${msgOf(memberError)}`);memberships0=memberRows||[];const ids0=memberships0.map(x=>x.class_id);if(ids0.length){const {data:joined,error:joinedError}=await supabase.from('classes').select('id,name,join_code,teacher_id').in('id',ids0).order('created_at');if(joinedError)throw new Error(`Could not load joined classes: ${msgOf(joinedError)}`);allClasses=joined||[];}}const uniq=[...new Map(allClasses.map(x=>[x.id,x])).values()];setClasses(uniq);setMemberships(memberships0);if(!uniq.some(c=>c.id===selectedClassId))setSelectedClassId('');if(uniq.length){const ids=uniq.map(x=>x.id);const {data:as,error:assignmentError}=await supabase.from('assignments').select('*,classes(name),assignment_completions(student_id,completed_at)').in('class_id',ids).order('due_at');if(assignmentError)throw new Error(`Could not load assignments: ${msgOf(assignmentError)}`);setCloudAssignments(as||[]);}else setCloudAssignments([]);}catch(e){setClassMsg(msgOf(e));}finally{setLoadingCloud(false);}};
 useEffect(()=>{if(session&&profile)refreshCloud();},[session,profile?.id,profile?.role]);
 useEffect(()=>{document.body.dataset.sbTheme=theme;},[theme]);
 useEffect(()=>save('sb-text-color',textColor),[textColor]);
 useEffect(()=>save('sb-items',items),[items]);useEffect(()=>save('sb-cards',cards),[cards]);useEffect(()=>save('sb-coins',coins),[coins]);useEffect(()=>save('sb-earned',earned),[earned]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-owned',shopDataScope),owned);},[owned,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-theme',shopDataScope),theme);},[theme,shopDataScope,accountShopScope]);
 useEffect(()=>save('sb-hide-after',hideAfter),[hideAfter]);useEffect(()=>save('sb-grade',grade),[grade]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-companion-owned',shopDataScope),companionOwned);},[companionOwned,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-companion-equipped',shopDataScope),companionEquipped);},[companionEquipped,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-owned-pets',shopDataScope),ownedPets);},[ownedPets,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-selected-pet',shopDataScope),selectedPet);},[selectedPet,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-owned-accessories',shopDataScope),ownedAccessories);},[ownedAccessories,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-equipped-accessory',shopDataScope),equippedAccessory);},[equippedAccessory,shopDataScope,accountShopScope]);
 useEffect(()=>{if(shopDataScope===accountShopScope)save(scopedKey('sb-pets-walk',shopDataScope),petsWalk);},[petsWalk,shopDataScope,accountShopScope]);
 useEffect(()=>{
   setBannerSpeech(pickPetMessage(selectedPet));
   setWalkSpeech(pickPetMessage(selectedPet));
 },[selectedPet]);
 useEffect(()=>{
   if(!petsWalk||!companionOwned) return;
   setWalkSpeech(pickPetMessage(selectedPet));
   const id=setInterval(()=>setWalkSpeech(pickPetMessage(selectedPet)),9000);
   return ()=>clearInterval(id);
 },[petsWalk,companionOwned,selectedPet]);
 useEffect(()=>{if(isTeacher){if(['Games','Boss Battles','Timer','Leagues'].includes(view))setView('Planner');if(timerRunning||focusActive){setTimerRunning(false);setFocusActive(false);setTimerFinished(false);setElapsedSeconds(0);setSecondsLeft(minutes*60);}}},[isTeacher]);
 useEffect(()=>{if(!timerRunning||isTeacher)return;const id=setInterval(()=>{setElapsedSeconds(e=>e+1);setSecondsLeft(s=>{if(s<=1){clearInterval(id);setTimerRunning(false);setFocusActive(false);setTimerFinished(true);if(minutes>45&&!isTeacher){setCoins(c=>c+5);setEarned(e=>e+5);}return 0;}return s-1;});},1000);return()=>clearInterval(id);},[timerRunning,minutes,isTeacher]);
 const award=n=>{setCoins(c=>c+n);setEarned(e=>e+n);};
 const activeItems=useMemo(()=>items.filter(x=>!x.done||hideAfter==='never'||!x.completedAt||(Date.now()-x.completedAt)<Number(hideAfter)*86400000),[items,hideAfter]);
 const cloudVisible=cloudAssignments.map(x=>({id:x.id,name:x.title,due:String(x.due_at).slice(0,10),difficulty:x.priority||'Medium',priority:x.priority||'Medium',done:x.my_completed??(x.assignment_completions||[]).some(c=>c.student_id===session.user.id),completionCount:(x.assignment_completions||[]).length,cloud:true,className:x.classes?.name||'Class assignment',teacher_id:x.teacher_id,instructions:x.instructions}));
 const allItems=[...activeItems,...cloudVisible];const sortDue=x=>{const d=new Date((x.due||today())+'T12:00:00');d.setDate(d.getDate()-Number(x.early||0));return d.toISOString().slice(0,10);};const sorted=[...allItems].sort((a,b)=>sortDue(a).localeCompare(sortDue(b))||({High:0,Medium:1,Low:2}[a.priority]??1)-({High:0,Medium:1,Low:2}[b.priority]??1));
 const visible=filter==='History'?items.filter(x=>x.done).sort((a,b)=>(b.completedAt||0)-(a.completedAt||0)):sorted.filter(x=>filter==='All'||(filter==='Active'?!x.done:x.done));
 const currentLeague=[...leagues].reverse().find(x=>earned>=x[1])||leagues[0],nextLeague=leagues.find(x=>earned<x[1]);
 const shopDataReady=shopDataScope===accountShopScope;
 const addAssignment=e=>{e.preventDefault();if(!name.trim()||!due)return;setItems(a=>[...a,{id:crypto.randomUUID(),name:name.trim(),due,difficulty,priority,early:Number(early),subject,done:false}]);setName('');setSubject('');setForm(false);};
 const toggleAssignment=async x=>{if(x.cloud){const current=!!x.done;const {error}=await supabase.rpc('set_assignment_completion',{p_assignment_id:x.id,p_completed:!current});if(error){setClassMsg(msgOf(error));return;}setCloudAssignments(a=>a.map(y=>y.id===x.id?{...y,my_completed:!current}:y));return;}const target=items.find(y=>y.id===x.id);if(!target)return;if(!target.done)award(5);setItems(a=>a.map(y=>y.id===x.id?(!y.done?{...y,done:true,completedAt:Date.now()}:{...y,done:false,completedAt:null}):y));};
 const startGame=(redo=false)=>{const lesson=makeGameLesson(gameType,grade,redo,gameLesson);setGameQs(lesson);setGameLesson(lesson);setGameIndex(0);setGameScore(0);setGameDone(false);setGameMsg('');};const answerGame=i=>{const score=gameScore+(i===gameQs[gameIndex][2]?1:0);setGameScore(score);if(gameIndex===gameQs.length-1){setGameDone(true);if(score>=3){award(5);setGameMsg(`You won with ${score} out of 5! You earned 5 coins!`);}else setGameMsg(`You got ${score} out of 5. You need at least 3 correct answers to win coins. Try again!`);}else setGameIndex(n=>n+1);};
 const startBoss=b=>{if(coins<5){setBossMsg('You need 5 coins to enter a boss battle.');setBoss(null);return;}const topicQuestions=bossTopicQuestions[bossSubject]||bossTopicQuestions.Mesopotamia;if(!Array.isArray(topicQuestions)||topicQuestions.length===0){setBossMsg('This boss topic is not available yet. Please choose another topic.');return;}const prepared=topicQuestions.map(q=>{const order=shuffled([0,1,2]);return [q[0],order.map(i=>q[1][i]),order.indexOf(q[2])];});setCoins(c=>c-5);setBoss(b);setBossQs(shuffled(prepared));setBossIndex(0);setBossHearts(3);setBossDone(false);setBossMsg('');};const answerBoss=i=>{const currentQuestion=bossQs[bossIndex];if(!currentQuestion){setBossDone(true);setBossMsg('The battle could not load its next question. Please return to the boss list and try again.');return;}const hearts=bossHearts-(i===currentQuestion[2]?0:1);setBossHearts(hearts);if(hearts<=0){setBossDone(true);setBossMsg('The boss wins this round. Your 5-coin entry fee was used.');return;}if(bossIndex===bossQs.length-1){setBossDone(true);award(15);setBossMsg('You won! You earned 15 coins!');}else setBossIndex(n=>n+1);};
 const startTimer=()=>{setSecondsLeft(minutes*60);setElapsedSeconds(0);setTimerFinished(false);setFocusActive(true);setTimerRunning(true);setView('Planner');};const resetTimer=()=>{setTimerRunning(false);setFocusActive(false);setTimerFinished(false);setElapsedSeconds(0);setSecondsLeft(minutes*60);};const endFocusSession=()=>{setTimerRunning(false);setFocusActive(false);setTimerFinished(false);setElapsedSeconds(0);setSecondsLeft(minutes*60);setView('Planner');};const elapsedLabel=`${String(Math.floor(elapsedSeconds/3600)).padStart(2,'0')}:${String(Math.floor((elapsedSeconds%3600)/60)).padStart(2,'0')}:${String(elapsedSeconds%60).padStart(2,'0')}`;
 const addCard=e=>{e.preventDefault();if(!cardSubject.trim()||!cardQ.trim()||!cardA.trim())return;setCards(a=>[...a,{id:crypto.randomUUID(),subject:cardSubject.trim(),q:cardQ.trim(),a:cardA.trim()}]);setCardQ('');setCardA('');setShowCardForm(false);};const currentCard=cards[cardIndex];
 const buy=it=>{if(owned.includes(it.id)){setTheme(it.id);return;}if(!isTeacher&&coins<it.price)return;if(!isTeacher)setCoins(c=>c-it.price);setOwned(a=>[...a,it.id]);setTheme(it.id);};
 const buyCompanion=()=>{if(companionOwned){setCompanionEquipped(v=>!v);return;}if(!isTeacher&&coins<125)return;if(!isTeacher)setCoins(c=>c-125);setCompanionOwned(true);setOwnedPets(a=>a.includes('mochi')?a:[...a,'mochi']);setSelectedPet('mochi');setCompanionEquipped(true);};
 const buyPet=pet=>{if(!companionOwned){setClassMsg('Adopt Mochi from the Shop first to unlock pet customization.');return;}if(ownedPets.includes(pet.id)){setSelectedPet(pet.id);return;}if(!isTeacher&&coins<pet.price)return;if(!isTeacher)setCoins(c=>c-pet.price);setOwnedPets(a=>[...a,pet.id]);setSelectedPet(pet.id);};
 const buyAccessory=item=>{if(!companionOwned){setClassMsg('Adopt Mochi from the Shop first to unlock accessories.');return;}if(ownedAccessories.includes(item.id)){setEquippedAccessory(equippedAccessory===item.id?'':item.id);return;}if(!isTeacher&&coins<item.price)return;if(!isTeacher)setCoins(c=>c-item.price);setOwnedAccessories(a=>[...a,item.id]);setEquippedAccessory(item.id);};
 const activePet=companionPets.find(p=>p.id===selectedPet)||companionPets[0];
 const petAvatar=(large=false)=><div className={`companion-avatar ${large?'large':''} pet-avatar`} aria-label={`${activePet.name}${equippedAccessory?`, wearing ${companionAccessories.find(a=>a.id===equippedAccessory)?.name||'an accessory'}`:''}`}><span className="pet-face">{activePet.emoji}</span>{equippedAccessory&&<span className="pet-accessory">{companionAccessories.find(a=>a.id===equippedAccessory)?.emoji||'🎩'}</span>}</div>;
 const signUp=async e=>{
  e.preventDefault();
  if(!supabase){setAuthMsg('Sign-in needs a Supabase project. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) to your environment first.');return;}
  setAuthBusy(true);setAuthMsg('');setEmailPending(false);
  try{
   const {data,error}=await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{emailRedirectTo:window.location.origin,data:{requested_role:role,display_name:displayName.trim()||email.split('@')[0],...(role==='student'?{grade:String(Number(grade))}:{})}}});
   if(error)throw error;
   if(!data.session)setEmailPending(true);
   setAuthMsg(role==='teacher'
    ? `Account created. ${data.session?'':'Check your email to confirm the account. '}Teacher access is pending administrator approval; it will not be enabled just by choosing Teacher here.`
    : data.session?'Account created and signed in.':'Account created. Check your inbox and spam folder for the confirmation email.');
  }catch(error){setAuthMsg(msgOf(error));}
  finally{setAuthBusy(false);}
 };
 const resendConfirmation=async()=>{
  if(!supabase||!email.trim()){setAuthMsg('Enter the email address you used to create your account first.');return;}
  setAuthBusy(true);setAuthMsg('');
  try{const {error}=await supabase.auth.resend({type:'signup',email:email.trim().toLowerCase(),options:{emailRedirectTo:window.location.origin}});if(error)throw error;setAuthMsg('A new confirmation email was requested. Check your inbox and spam folder.');}
  catch(error){setAuthMsg(msgOf(error));}
  finally{setAuthBusy(false);}
 };
 const signIn=async e=>{
  e.preventDefault();
  if(!supabase){setAuthMsg('Sign-in is not configured yet. Add your Supabase URL and publishable/anon key, then redeploy.');return;}
  setAuthBusy(true);setAuthMsg('');setEmailPending(false);
  try{const {data,error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});if(error)throw error;if(!data.session)throw new Error('Supabase did not return a session. Check your project Auth settings.');setView('Planner');}
  catch(error){setAuthMsg(msgOf(error));if(/email not confirmed/i.test(String(error?.message||'')))setEmailPending(true);}
  finally{setAuthBusy(false);}
 };
 const signOut=async()=>{if(supabase){const {error}=await supabase.auth.signOut();if(error){setAuthMsg(msgOf(error));return;}}setSession(null);setProfile(null);setView('Planner');setAuthMsg('');};
 const createClass=async e=>{e.preventDefault();if(!className.trim())return;const code=(Math.random().toString(36).slice(2,8)+Math.random().toString(36).slice(2,4)).toUpperCase();const {error}=await supabase.from('classes').insert({name:className.trim(),join_code:code,teacher_id:session.user.id});if(error)setClassMsg(msgOf(error));else{setClassName('');setClassMsg(`Class created! Join code: ${code}`);await refreshCloud();}};
 const joinClass=async e=>{e.preventDefault();const {data,error}=await supabase.rpc('join_class_by_code',{p_join_code:joinCode.trim().toUpperCase()});if(error)setClassMsg(msgOf(error));else{setClassMsg(`You joined ${data?.class_name||'the class'}!`);setJoinCode('');refreshCloud();}};
 const postAssignment=async e=>{e.preventDefault();const owned=classes.filter(c=>c.teacher_id===session.user.id);const chosen=owned.find(c=>c.id===assignmentClass)||owned.find(c=>c.name.trim().toLowerCase()===assignmentClass.trim().toLowerCase());if(!chosen){setClassMsg('Please choose one of your classrooms before posting homework.');return;}const {error}=await supabase.from('assignments').insert({class_id:chosen.id,title:assignmentTitle.trim(),instructions:assignmentInstructions,due_at:assignmentDue,priority:assignmentPriority,teacher_id:session.user.id});if(error)setClassMsg(msgOf(error));else{setAssignmentTitle('');setAssignmentInstructions('');setAssignmentClass('');setClassMsg('Homework posted!');refreshCloud();}};
 const timerLabel=`${String(Math.floor(secondsLeft/60)).padStart(2,'0')}:${String(secondsLeft%60).padStart(2,'0')}`;
 const monthDays=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),monthOffset=new Date(month.getFullYear(),month.getMonth(),1).getDay();
 return <div className={`app theme-${theme}`} style={{'--sb-ink':textColor,'--sb-text-color':textColor}}>
 <header><div className="brand"><div className="logo"><img src={studyBuddyLogo} alt="Study Buddy tiger logo" className="logo-img" /></div><div><h1>Study Buddy</h1><p>Learn, level up, and stay organized</p></div></div><div className="header-right">{!isTeacher&&(focusActive||timerFinished)&&<div className="focus-topbar"><span className="focus-dot"/><span><b>{elapsedLabel}</b><small>{timerFinished?'Completed':timerRunning?'Focus time':'Paused'}</small></span>{focusActive&&(timerRunning?<button onClick={()=>setTimerRunning(false)} aria-label="Pause focus timer">Ⅱ</button>:<button onClick={()=>setTimerRunning(true)} aria-label="Resume focus timer">▶</button>)}<button className="focus-stop" onClick={endFocusSession} aria-label="Clear focus timer">×</button></div>}<div className="coin-pill">🪙 {coins} coins</div>{!focusActive&&(session?<button className="secondary" onClick={signOut}>Sign out</button>:<button className="secondary" onClick={()=>setView('Account')}>Sign in</button>)}</div></header>
 <section className={`stats ${isTeacher?'stats-teacher':''}`}><div><strong>{items.filter(x=>!x.done).length+cloudVisible.filter(x=>!x.done).length}</strong><span>To do</span></div><div><strong>{items.filter(x=>x.done).length+cloudVisible.filter(x=>x.done).length}</strong><span>Completed</span></div>{!isTeacher&&<div><strong>{currentLeague[0]}</strong><span>Your league</span></div>}</section>
 <nav>{(focusActive?['Planner','Calendar']:isTeacher?['Planner','Calendar','Classes','Flashcards','Shop','Companion','Settings','Account']:['Planner','Calendar','Classes','Games','Boss Battles','Timer','Flashcards','Leagues','Shop','Companion','Settings','Account']).map(v=><button key={v} className={view===v?'selected':''} onClick={()=>setView(v)}>{v}</button>)}</nav>{focusActive&&!isTeacher&&<div className="focus-banner">🎯 Focus Mode is on. Only your Planner and Calendar are available. Keep going!</div>}
 {view==='Planner'&&<main>{companionEquipped&&<section className="companion-banner">{petAvatar()}<div><h3>{activePet.name}</h3><p>{bannerSpeech}</p></div><button className="secondary" onClick={()=>setView('Companion')}>Companion settings</button></section>}<div className="section-head"><div><h2>My assignments</h2><p>Sorted by due date, priority, and early reminders</p></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Active</option><option>All</option><option>Completed</option><option>History</option></select></div><div className="settings-row"><label>Hide completed after <select value={hideAfter} onChange={e=>setHideAfter(e.target.value)}><option value="never">Never</option><option value="1">1 day</option><option value="3">3 days</option><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option></select></label><small>Completed work remains in History. Cloud assignments are managed by your teacher.</small></div>{visible.length===0?<div className="empty"><div>📚</div><h3>You're all caught up!</h3><p>Add homework or join a class to see assignments here.</p></div>:<div className="list">{visible.map(x=><article className={`assignment ${x.done?'completed':''}`} key={x.id}><input type="checkbox" checked={!!x.done} onChange={()=>toggleAssignment(x)} aria-label="Mark complete"/><div className="assignment-info"><h3>{x.name}</h3><p>Due {new Date(x.due+'T12:00:00').toLocaleDateString()} · {x.cloud?x.className:(x.subject||'Personal homework')}</p>{x.instructions&&<small>{x.instructions}</small>}{x.cloud&&profile?.role==='teacher'&&<small>{x.completionCount||0} student completion(s)</small>}</div><span className={`difficulty ${(x.priority||x.difficulty||'Medium').toLowerCase()}`}>{x.priority||x.difficulty||'Medium'}</span>{!x.cloud&&<button className="delete" onClick={()=>setItems(a=>a.filter(y=>y.id!==x.id))}>×</button>}</article>)}</div>}<button className="primary add-button" onClick={()=>setForm(true)}>＋ Add personal assignment</button></main>}
 {view==='Calendar'&&<main><div className="month-head"><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}>‹</button><h2>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}>›</button></div><div className="calendar">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><b key={d}>{d}</b>)}{Array.from({length:monthOffset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:monthDays},(_,i)=>{const n=i+1,key=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`;const dayItems=allItems.filter(x=>x.due===key);return <button type="button" aria-label={`${key}, ${dayItems.length} assignments`} className={`day ${key===today()?'today':''} ${key===selectedCalendarDay?'selected-day':''}`} key={key} onClick={()=>setSelectedCalendarDay(key)}><span>{n}</span>{dayItems.length>0&&<span className="day-dots">{dayItems.map((x,j)=>{const label=x.className||x.subject||'Personal';let hash=0;for(let k=0;k<label.length;k++)hash=(hash*31+label.charCodeAt(k))>>>0;const colors=['#4f7df3','#18a58a','#e59b35','#9b65d6','#e15d75','#299fc4','#6b8e23'];return <i key={`${x.id}-${j}`} title={`${label}: ${x.name}`} style={{background:colors[hash%colors.length]}}/>})}</span>}</button>})}</div><section className="calendar-day-details"><h3>{new Date(selectedCalendarDay+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</h3>{allItems.filter(x=>x.due===selectedCalendarDay).length===0?<p className="muted">No assignments due on this day.</p>:<div className="calendar-assignment-list">{allItems.filter(x=>x.due===selectedCalendarDay).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>{const label=x.className||x.subject||'Personal assignment';let hash=0;for(let k=0;k<label.length;k++)hash=(hash*31+label.charCodeAt(k))>>>0;const colors=['#4f7df3','#18a58a','#e59b35','#9b65d6','#e15d75','#299fc4','#6b8e23'];return <article className="month-item calendar-assignment" key={x.id}><span className="class-color-dot" style={{background:colors[hash%colors.length]}}/><div className="calendar-assignment-info"><strong>{x.name}</strong><small>{label}{x.done?' · Completed':''}</small>{x.instructions&&<p>{x.instructions}</p>}</div><small>{x.priority||x.difficulty||'Medium'}</small></article>})}</div>}</section><h3 className="month-label">All assignments this month</h3>{allItems.filter(x=>x.due.startsWith(`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`)).sort((a,b)=>a.due.localeCompare(b.due)).map(x=><div className="month-item" key={x.id}><span>{x.name} <small>· {x.className||x.subject||'Personal'}</small></span><small>{x.due}</small></div>)}</main>}
 {view==='Classes'&&<main><h2>My Classes</h2>{!supabase&&<p className="notice">Connect Supabase in your project settings to enable shared classrooms.</p>}{session&&profile?<><p className="muted">Signed in as {profile.display_name} · {profile.role}</p>{profile.role==='teacher'?<><form className="inline-form" onSubmit={createClass}><label>Create a classroom<input required value={className} onChange={e=>setClassName(e.target.value)} placeholder="e.g. 6th Grade Science"/></label><button className="primary">Create class</button></form><h3>Post homework</h3><form className="drawer-form" onSubmit={postAssignment}><label>Choose a class<select required value={assignmentClass} onChange={e=>setAssignmentClass(e.target.value)}><option value="">Select one of your classes</option>{classes.filter(c=>c.teacher_id===session.user.id).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><small>All classrooms you created appear here. Choose which class should receive this homework.</small></label><label>Assignment title<input required value={assignmentTitle} onChange={e=>setAssignmentTitle(e.target.value)}/></label><label>Instructions<textarea value={assignmentInstructions} onChange={e=>setAssignmentInstructions(e.target.value)}/></label><label>Due date<input type="date" required value={assignmentDue} onChange={e=>setAssignmentDue(e.target.value)}/></label><label>Priority<select value={assignmentPriority} onChange={e=>setAssignmentPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label><button className="primary">Post homework</button></form></>:<form className="inline-form" onSubmit={joinClass}><label>Join a class with its code<input required value={joinCode} onChange={e=>setJoinCode(e.target.value)} placeholder="Enter class code"/></label><button className="primary">Join class</button></form>}<h3>Your classrooms</h3>{classes.length===0?<p className="muted">{loadingCloud?'Loading classrooms…':'No classes yet.'}</p>:<div className="list">{classes.map(c=><article className={`assignment class-select-card ${selectedClassId===c.id?'selected-class':''}`} key={c.id}><button type="button" className="class-open-button" onClick={()=>setSelectedClassId(selectedClassId===c.id?'':c.id)}><div className="assignment-info"><h3>{c.name}</h3><p>{c.teacher_id===session.user.id?'Your classroom':'Joined classroom'}</p></div><span>{selectedClassId===c.id?'Hide assignments':'View assignments →'}</span></button>{c.teacher_id===session.user.id&&<strong>{c.join_code}</strong>}</article>)}</div>}{selectedClassId&&(()=>{const selected=classes.find(c=>c.id===selectedClassId);const classAssignments=cloudAssignments.filter(a=>a.class_id===selectedClassId);return <section className="class-assignment-panel"><h3>{selected?.name||'Class'} assignments</h3>{classAssignments.length===0?<p className="muted">No assignments have been posted to this class yet.</p>:<div className="list">{classAssignments.map(a=><article className="assignment" key={a.id}><div className="assignment-info"><h3>{a.title}</h3><p>Due {String(a.due_at).slice(0,10)} · {a.priority||'Medium'}</p>{a.instructions&&<small>{a.instructions}</small>}{profile.role==='teacher'&&<small>{(a.assignment_completions||[]).length} student completion(s)</small>}</div></article>)}</div>}<button className="secondary" onClick={()=>{setView('Planner');setFilter('All');}}>See assignments in Planner</button></section>})()}<button className="secondary" onClick={refreshCloud}>Refresh classes</button>{classMsg&&<p className="notice">{classMsg}</p>}</>:<p className="muted">Sign in or create an account to create or join classrooms.</p>}</main>}
 {view==='Games'&&!isTeacher&&<main><h2>Learning Games</h2><p className="muted">Random questions matched to Grade {grade}. Win by getting at least 3 out of 5 correct to earn 5 coins.</p>{!gameQs.length||gameDone?<><div className="game-select">{Object.keys(gradeQuestionBanks[gradeBand(Number(grade))]).map(t=><button className={gameType===t?'selected-game':''} key={t} onClick={()=>setGameType(t)}>{t}</button>)}</div>{gameDone&&<div className="result"><h3>{gameMsg}</h3><p>Your score: {gameScore}/5</p></div>}{gameDone?<div className="game-select"><button className="primary" onClick={()=>startGame(false)}>New random lesson</button><button className="secondary" onClick={()=>startGame(true)}>Redo same lesson</button></div>:<button className="primary" onClick={()=>startGame(false)}>Start random game</button>}</>:<div className="quiz"><div className="progress">Grade {grade} · {gameType} · Question {gameIndex+1} of 5 · Score {gameScore}</div><h3>{gameQs[gameIndex][0]}</h3><div className="answers">{gameQs[gameIndex][1].map((a,i)=><button key={a} onClick={()=>answerGame(i)}>{a}</button>)}</div></div>}</main>}
 {view==='Boss Battles'&&!isTeacher&&<main><h2>Boss Battles</h2><p className="muted">Choose a subject, then answer 10 challenging questions. Pay 5 coins to enter; win 15 coins. You have 3 hearts. Friendly brain challenges only.</p>{!boss?<><div className="boss-topic-picker"><div><h3>Choose your study subject</h3><p>Boss questions will be about this topic.</p></div><select value={bossSubject} onChange={e=>setBossSubject(e.target.value)}>{Object.keys(bossTopicQuestions).map(topic=><option key={topic}>{topic}</option>)}</select></div><div className="boss-grid">{bosses.map(b=><div className="boss-card" key={b.name}><div className={`boss-avatar ${b.color}`}>{b.emoji}</div><h3>{b.name}</h3><p>{b.intro}</p><small>Subject: {bossSubject} · 10 questions</small><button className="primary" onClick={()=>startBoss(b)}>Battle · 5 🪙</button></div>)}</div></>:<div className="battle"><div className={`boss-avatar big ${boss.color}`}>{boss.emoji}</div><h2>{boss.name}</h2><div className="hearts">{'❤️'.repeat(bossHearts)}{'🖤'.repeat(3-bossHearts)}</div>{bossDone?<div className="result"><h3>{bossMsg}</h3><button className="primary" onClick={()=>{setBoss(null);setBossDone(false);}}>Back to bosses</button></div>:<><p className="progress">{bossSubject} · Question {bossIndex+1} of {bossQs.length}</p><h3>{bossQs[bossIndex][0]}</h3><div className="answers">{bossQs[bossIndex][1].map((a,i)=><button key={a} onClick={()=>answerBoss(i)}>{a}</button>)}</div></>}</div>}{bossMsg&&!boss&&<p className="notice">{bossMsg}</p>}</main>}
 {view==='Timer'&&!isTeacher&&<main className="timer-main"><h2>Study Timer</h2><p className="muted">Finish a session longer than 45 minutes to earn 5 coins.</p><div className="timer-display">{timerLabel}</div><label className="duration">Session length <input type="number" min="1" max="180" value={minutes} disabled={timerRunning} onChange={e=>{const n=Math.max(1,Math.min(180,Number(e.target.value)||1));setMinutes(n);setSecondsLeft(n*60);setTimerFinished(false);}}/> minutes</label><div className="timer-actions">{!timerRunning?<button className="primary" onClick={startTimer}>{timerFinished?'Start again':'Start timer'}</button>:<button className="secondary" onClick={()=>setTimerRunning(false)}>Pause</button>}<button className="secondary" onClick={resetTimer}>Reset</button></div>{focusActive&&<p className="muted">Focus time so far: <b>{elapsedLabel}</b>. Use the timer controls at the top to pause, resume, or end your session.</p>}{timerFinished&&<div className="result"><h3>{minutes>45?'Session complete! You earned 5 coins!':'Session complete! Great work!'}</h3><p>You worked for {elapsedLabel}.</p></div>}</main>}
 {view==='Flashcards'&&<main><div className="section-head"><div><h2>Flashcards</h2><p>Practice a little at a time</p></div><button className="primary" onClick={()=>setShowCardForm(true)}>＋ Create card</button></div>{!currentCard?<div className="empty"><h3>No flashcards yet</h3><p>Create your first card.</p></div>:<div className="flash-area"><button className={`flashcard ${flipped?'flipped':''}`} onClick={()=>setFlipped(!flipped)}><small>{flipped?'ANSWER':'QUESTION'}</small><strong>{flipped?currentCard.a:currentCard.q}</strong><small>Click to flip</small></button><div className="card-controls"><button className="secondary" onClick={()=>{setCardIndex((cardIndex-1+cards.length)%cards.length);setFlipped(false);}}>← Previous</button><span>{cardIndex+1} / {cards.length}</span><button className="secondary" onClick={()=>{setCardIndex((cardIndex+1)%cards.length);setFlipped(false);}}>Next →</button></div><p className="muted">{currentCard.subject} <button className="link-button" onClick={()=>{setCards(a=>a.filter(x=>x.id!==currentCard.id));setCardIndex(0);}}>Delete card</button></p></div>}</main>}
 {view==='Leagues'&&!isTeacher&&<main><h2>Coin Leagues</h2><p className="muted">Your league is based on all coins earned—not coins left to spend.</p><div className="league-current"><div className="trophy">🏆</div><div><small>CURRENT LEAGUE</small><h2>{currentLeague[0]}</h2><p>{earned.toLocaleString()} total coins earned</p></div></div>{nextLeague?<><div className="progress-label"><span>Progress to {nextLeague[0]}</span><b>{earned.toLocaleString()} / {nextLeague[1].toLocaleString()}</b></div><div className="bar"><i style={{width:`${Math.min(100,earned/nextLeague[1]*100)}%`}}/></div></>:<p className="result">You reached the highest league!</p>}<div className="league-list">{leagues.map(([n,v])=><div key={n} className={earned>=v?'unlocked':''}><span>{earned>=v?'🏅':'🔒'} {n}</span><b>{v.toLocaleString()} coins</b></div>)}</div></main>}
 {view==='Shop'&&<main><h2>Coin Shop</h2><p className="muted">{isTeacher?'Teacher shop: every item is free. Teacher shop ownership is saved separately from student accounts.':'Buy a background, then press Use background whenever you want to switch. Prices apply to student accounts.'}</p>{!shopDataReady?<p className="notice">Loading this account’s shop…</p>:<><div className="companion-shop-card">{petAvatar()}<div className="companion-shop-info"><h3>{activePet.name}</h3><p>A friendly study companion who appears on your Planner and cheers you on.</p><b>{companionOwned?'Owned':isTeacher?'Free for teachers':'125 coins'}</b></div><button className="primary" disabled={!isTeacher&&!companionOwned&&coins<125} onClick={buyCompanion}>{companionOwned?(companionEquipped?'Put away':'Equip companion'):isTeacher?'Get for free':'Buy Study Cat'}</button></div><div className="shop-grid">{shopItems.map(it=><div className={`shop-card ${theme===it.id?'active-theme':''}`} key={it.id}><div className="swatch" style={it.image?{backgroundImage:`linear-gradient(180deg,rgba(15,25,45,.04),rgba(15,25,45,.25)),url("${it.image}")`}:{background:it.swatch}}/><h3>{it.name}</h3><p className="shop-description">{it.description}</p><p className="shop-price">{owned.includes(it.id)?'Owned':isTeacher?'Free for teachers':`${it.price} coins`}</p><button className={owned.includes(it.id)?'secondary':'primary'} disabled={!isTeacher&&!owned.includes(it.id)&&coins<it.price} onClick={()=>buy(it)}>{theme===it.id?'Selected':owned.includes(it.id)?'Use background':isTeacher?'Get for free':'Buy background'}</button></div>)}</div></>}</main>}
 {view==='Companion'&&<main><h2>Companion Settings</h2><p className="muted">Choose your study buddy, collect more pets, and dress them up with fun accessories. Your choices are saved for this account in this browser.</p><section className="companion-profile">{petAvatar(true)}<h3>{activePet.name}</h3><p>{companionOwned?'Your study buddy is ready for an adventure!':isTeacher?'Adopt Mochi for free to unlock pets and accessories.':'Adopt Mochi in the Shop for 125 coins to unlock pet customization.'}</p>{companionOwned?<button className="primary" onClick={()=>setCompanionEquipped(v=>!v)}>{companionEquipped?'Put companion away':'Equip companion'}</button>:<button className="primary" disabled={!isTeacher&&coins<125} onClick={buyCompanion}>{isTeacher?'Adopt Mochi for free':'Adopt Mochi · 125 coins'}</button>}<p className="muted">Status: {companionOwned?(companionEquipped?'Equipped — visible on your Planner':'Owned — not equipped'):'Not owned yet'}</p><div className="pet-walk-setting"><div><h3>Let your pet walk the perimeter</h3><p className="muted">Your pet will walk all the way around the edges of the screen while you use Study Buddy.</p></div><button type="button" className={petsWalk?'secondary':'primary'} disabled={!companionOwned} onClick={()=>setPetsWalk(v=>!v)}>{petsWalk?'Turn walking off':'Turn walking on'}</button></div>{!companionOwned&&<p className="muted">Adopt a pet first to turn on screen walking.</p>}</section><section className="pet-customize-section"><h3>Choose your pet</h3><p className="muted">Own a pet to select it. Teachers can get every pet for free.</p><div className="pet-choice-grid">{companionPets.map(pet=><article className={`pet-choice ${selectedPet===pet.id?'pet-choice-active':''}`} key={pet.id}><div className="pet-choice-emoji">{pet.emoji}</div><strong>{pet.name}</strong><small>{ownedPets.includes(pet.id)?'Owned':isTeacher?'Free':`${pet.price} coins`}</small><button type="button" className={selectedPet===pet.id?'secondary':'primary'} disabled={!companionOwned||(!ownedPets.includes(pet.id)&&!isTeacher&&coins<pet.price)} onClick={()=>buyPet(pet)}>{selectedPet===pet.id?'Selected':ownedPets.includes(pet.id)?'Choose pet':isTeacher?'Get for free':'Adopt pet'}</button></article>)}</div></section><section className="pet-customize-section"><div className="section-head"><div><h3>Accessories</h3><p>Hats, crowns, bows, and more!</p></div><button type="button" className="secondary" onClick={()=>setEquippedAccessory('')} disabled={!equippedAccessory}>Remove accessory</button></div><div className="pet-choice-grid accessory-grid">{companionAccessories.map(item=><article className={`pet-choice ${equippedAccessory===item.id?'pet-choice-active':''}`} key={item.id}><div className="pet-choice-emoji accessory-preview"><span>{activePet.emoji}</span><i>{item.emoji}</i></div><strong>{item.name}</strong><small>{ownedAccessories.includes(item.id)?'Owned':isTeacher?'Free':`${item.price} coins`}</small><button type="button" className={equippedAccessory===item.id?'secondary':'primary'} disabled={!companionOwned||(!ownedAccessories.includes(item.id)&&!isTeacher&&coins<item.price)} onClick={()=>buyAccessory(item)}>{equippedAccessory===item.id?'Unequip':ownedAccessories.includes(item.id)?'Equip':isTeacher?'Get for free':'Buy accessory'}</button></article>)}</div></section>{classMsg&&/Adopt Mochi/.test(classMsg)&&<p className="notice" role="status">{classMsg}</p>}</main>}
 {view==='Settings'&&<main><h2>Appearance settings</h2><section className="appearance-settings"><h3>Pet walking</h3><p className="muted">Choose whether your companion walks the whole perimeter of the screen.</p><button type="button" className={petsWalk?'secondary':'primary'} disabled={!companionOwned} onClick={()=>setPetsWalk(v=>!v)}>{petsWalk?'Turn pet walking off':'Turn pet walking on'}</button><p className="muted">{petsWalk?'Your pet is walking the whole perimeter of the screen!':'Pet walking is turned off.'}</p>{!companionOwned&&<button type="button" className="secondary" onClick={()=>setView('Companion')}>Choose a pet in Companion Settings</button>}</section><p className="muted">Change the color of words so they are easier to read on your frosted-glass backgrounds. This setting is saved on this browser.</p><section className="appearance-settings"><label htmlFor="text-color-picker">Text color</label><div className="color-setting-row"><input id="text-color-picker" type="color" value={textColor} onChange={e=>setTextColor(e.target.value)} aria-label="Choose text color"/><span className="color-preview" style={{color:textColor}}>Preview: Study Buddy is easier to read!</span></div><div className="color-presets"><button type="button" className="secondary" onClick={()=>setTextColor('#18243a')}>Dark navy</button><button type="button" className="secondary" onClick={()=>setTextColor('#000000')}>Black</button><button type="button" className="secondary" onClick={()=>setTextColor('#ffffff')}>White</button><button type="button" className="secondary" onClick={()=>setTextColor('#f8fafc')}>Soft white</button><button type="button" className="secondary" onClick={()=>setTextColor('#334155')}>Slate</button></div><p className="muted">Tip: use dark text on light backgrounds and white text on dark backgrounds.</p><button type="button" className="secondary" onClick={()=>setTextColor('#18243a')}>Reset text color</button></section></main>}
 {view==='Account'&&<main><h2>Accounts</h2>{session?<><p>Signed in as <b>{session.user.email}</b></p><p className="muted">Role: {profile?.role||'Loading profile…'}</p>{session.user.user_metadata?.requested_role==='teacher'&&profile?.role!=='teacher'&&<p className="notice">Teacher access is pending administrator approval. Until approved, this account uses student features and student shop prices.</p>}<button className="secondary" onClick={signOut}>Sign out</button><p className="muted">Use Classes to create or join classrooms.</p></>:<><p className="muted">Create a student account or request teacher access. Supabase settings are required for accounts to work across devices.</p>{!supabase&&<p className="notice">Supabase is not configured. Add the Supabase URL and publishable (or anon) key, run the included SQL setup, and redeploy to enable sign-in.</p>}<div className="game-select"><button className={authMode==='signin'?'selected-game':''} onClick={()=>{setAuthMode('signin');setAuthMsg('');setEmailPending(false);}}>Sign in</button><button className={authMode==='signup'?'selected-game':''} onClick={()=>{setAuthMode('signup');setAuthMsg('');setEmailPending(false);}}>Create account</button></div><form className="drawer-form" onSubmit={authMode==='signup'?signUp:signIn}>{authMode==='signup'&&<><label>Your name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} required/></label><label>Account type<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="teacher">Teacher (requires approval)</option></select></label>{role==='teacher'&&<p className="muted">Teacher signup requests do not unlock teacher features automatically. A site administrator must approve the account in Supabase.</p>}{role==='student'&&<label>What grade are you in?<select value={grade} onChange={e=>setGrade(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>Grade {i+1}</option>)}</select></label>}</>}<label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete={authMode==='signup'?'new-password':'current-password'} minLength="6" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={authBusy}>{authBusy?'Please wait…':authMode==='signup'?'Create account':'Sign in'}</button></form>{authMsg&&<p className="notice" role="status">{authMsg}</p>}{emailPending&&<button type="button" className="secondary" disabled={authBusy} onClick={resendConfirmation}>{authBusy?'Please wait…':'Resend confirmation email'}</button>}</>}</main>}
 {form&&<div className="overlay"><form className="drawer" onSubmit={addAssignment}><div className="drawer-head"><h2>New assignment</h2><button type="button" className="close" onClick={()=>setForm(false)}>×</button></div><label>Homework name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Math worksheet"/></label><label>Class / subject<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g. Science"/></label><label>Due date<input type="date" required value={due} onChange={e=>setDue(e.target.value)}/></label><label>Difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Show earlier by (days)<input type="number" min="0" max="30" value={early} onChange={e=>setEarly(e.target.value)}/></label><div className="form-actions"><button type="button" className="secondary" onClick={()=>setForm(false)}>Cancel</button><button className="primary">Save assignment</button></div></form></div>}
 {showCardForm&&<div className="overlay"><form className="drawer" onSubmit={addCard}><div className="drawer-head"><h2>New flashcard</h2><button type="button" className="close" onClick={()=>setShowCardForm(false)}>×</button></div><label>Subject<input required value={cardSubject} onChange={e=>setCardSubject(e.target.value)}/></label><label>Question<textarea required value={cardQ} onChange={e=>setCardQ(e.target.value)}/></label><label>Answer<textarea required value={cardA} onChange={e=>setCardA(e.target.value)}/></label><div className="form-actions"><button type="button" className="secondary" onClick={()=>setShowCardForm(false)}>Cancel</button><button className="primary">Save card</button></div></form></div>}
 <footer>Study Buddy · Keep learning, keep leveling up! {loadingCloud?'· Syncing…':''}</footer>{petsWalk&&companionOwned&&<div className="walking-pet" aria-label={`${activePet.name} walking around the screen`}><div className="walking-pet-avatar">{petAvatar()}</div><span className="walking-pet-speech">{walkSpeech}</span></div>}</div>
}
createRoot(document.getElementById('root')).render(<App/>);
