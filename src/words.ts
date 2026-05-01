// Curated wordlist, grouped by length tier. Early waves pull from short tiers;
// later waves mix in longer words. Kept short on purpose — better to repeat
// satisfying words than throw obscure ones.

export const WORDS_SHORT = [
  'air','arc','axe','bee','big','bit','bow','box','boy','bug','bun','cat','cog','cow','cry','cub',
  'cup','dim','dog','dry','dye','egg','elf','elk','eye','fig','fin','fly','fog','fox','gas','gel',
  'gem','gig','god','gum','hat','hex','hip','hub','ice','ink','jab','jar','jaw','jet','joy','kid',
  'lab','lap','log','low','map','mob','mud','net','nut','oak','one','owl','pad','pen','pie','pin',
  'pit','pop','pot','pow','pup','rag','ram','rat','ray','rib','rim','rip','rot','rug','run','rye',
  'sap','saw','sky','sob','spy','sum','sun','tab','tap','tie','tip','toe','tug','urn','van','vat',
  'vex','war','wax','web','wig','win','yak','yam','yap','zap','zip','zoo',
];

export const WORDS_MID = [
  'apex','asks','axis','base','beam','bird','bite','blue','bolt','bond','book','boot','born','brew',
  'cake','calm','cell','clap','clip','code','coin','cold','crew','dawn','deck','desk','disk','dive',
  'dock','door','drum','dust','echo','edge','epic','exam','fact','fade','fail','fake','fang','fast',
  'flag','flow','foam','fold','foot','fork','form','fuel','gate','gear','gift','glow','goal','gold',
  'gust','hack','halo','hand','hawk','heat','herd','hero','high','hint','home','hope','idea','iron',
  'jade','jest','join','jolt','jump','keen','kick','king','knot','land','lane','lava','leap','left',
  'lens','life','lift','lime','line','link','lion','loft','look','loop','luck','main','mark','mask',
  'mass','math','mesh','milk','mind','mode','moon','moss','myth','nail','navy','near','neon','node',
  'noon','note','oath','open','opus','oval','page','park','pass','past','path','peak','pier','plot',
  'pole','pond','port','post','pour','pulp','pure','quay','race','rail','rain','rare','rate','razr',
  'reef','rent','rice','rise','road','roll','romp','root','rope','rose','rune','rust','sage','sail',
  'salt','sand','sash','seed','self','semi','ship','shop','sign','silo','silt','site','skim','slab',
  'slam','sled','slip','snap','solo','song','soup','spam','spin','star','step','stir','stop','surf',
  'swan','swap','tact','tame','task','team','test','text','tide','tile','tilt','time','tone','tool',
  'tour','town','tray','tree','trim','trip','tuna','turn','type','user','vast','vein','vent','vice',
  'vine','volt','wand','warp','wash','wave','wide','wild','will','wind','wing','wipe','wire','wood',
  'word','work','worm','yarn','year','yeti','zeal','zero',
];

export const WORDS_LONG = [
  'alloy','amber','angle','arena','blade','brass','brave','breez','brisk','broom','candy','canon',
  'canyon','cargo','cedar','clamp','clock','cloud','comet','crane','crisp','crown','curse','cycle',
  'demon','depth','draft','drift','eagle','earth','ember','enemy','flame','flask','flock','flora',
  'flute','focus','forge','fract','frost','glade','glass','globe','glove','grail','grain','grape',
  'grasp','green','guild','heart','hover','ivory','jewel','jolly','knife','lance','laser','laver',
  'lemon','liver','lobby','lodge','lunar','magma','manor','metal','meter','minor','model','moose',
  'motor','mound','mount','mover','niche','nimbu','noble','nymph','oasis','orbit','orion','otter',
  'ozone','panic','pearl','pixel','plain','planet','plume','poker','prism','probe','quark','quart',
  'quest','quick','radar','radio','reign','relay','river','royal','salad','satin','scale','sceptr',
  'scout','seven','shade','shape','shark','shore','silk','siren','sleet','slope','snake','snowy',
  'solar','spear','spire','spore','stake','stark','steel','stork','storm','study','swarm','sword',
  'tango','tempo','tepid','tiger','token','tonic','torch','total','tower','trade','trick','triad',
  'troll','trust','tundra','union','vault','venom','vigil','vital','vivid','voice','voter','wager',
  'wagon','watch','wheat','wheel','whisk','willow','witch','woven','wrist','xenon','yodel','zebra',
  'zonal','zoning',
];

export const WORDS_EXPERT = [
  'abrasion','airborne','alchemy','allegiance','almanac','ancestor','anemone','aquaduct',
  'astronaut','barricade','battalion','beacon','blizzard','boulevard','butterfly','cathedral',
  'centaur','chandelier','cipher','citadel','crescendo','cyclone','daydream','diamond',
  'doppler','duality','elemental','emerald','emporium','enchant','enigma','equinox','evergreen',
  'fairlight','fjord','flagship','flamingo','fluorite','foothold','foxglove','fractal',
  'gauntlet','glacier','goldfinch','grimoire','hourglass','infrared','keystone','kinetic',
  'labyrinth','lantern','librarian','limestone','manifold','metropol','minotaur','monarch',
  'mosaic','nebula','obsidian','octagon','oracle','overture','panorama','parallax','pavilion',
  'phantom','phoenix','pioneer','plateau','quartzite','radiance','rampart','reverb','rhapsody',
  'sapphire','scholar','seraphim','silhouette','sojourn','solstice','sovereign','sphinx',
  'stalwart','sundial','tapestry','terrace','threshold','tournament','transit','trident',
  'tundra','umbrella','vagabond','velocity','venture','victorious','vortex','warren','whirlwind',
  'wildfire','xenolith','yearling','zenith','zeppelin',
];

export interface WaveProfile {
  wave: number;
  durationSec: number;     // how long this wave lasts before next
  spawnEverySec: number;   // mean time between spawns
  fallSpeed: number;       // base pixel/sec
  pools: Array<typeof WORDS_SHORT>;
}

// Each wave gets faster, denser, and pulls from longer-word pools.
const profiles: WaveProfile[] = [
  { wave: 1,  durationSec: 30, spawnEverySec: 1.8, fallSpeed: 60,  pools: [WORDS_SHORT] },
  { wave: 2,  durationSec: 30, spawnEverySec: 1.5, fallSpeed: 70,  pools: [WORDS_SHORT, WORDS_MID] },
  { wave: 3,  durationSec: 30, spawnEverySec: 1.3, fallSpeed: 82,  pools: [WORDS_SHORT, WORDS_MID] },
  { wave: 4,  durationSec: 30, spawnEverySec: 1.15,fallSpeed: 95,  pools: [WORDS_MID] },
  { wave: 5,  durationSec: 30, spawnEverySec: 1.0, fallSpeed: 110, pools: [WORDS_MID, WORDS_LONG] },
  { wave: 6,  durationSec: 30, spawnEverySec: 0.95,fallSpeed: 125, pools: [WORDS_MID, WORDS_LONG] },
  { wave: 7,  durationSec: 30, spawnEverySec: 0.85,fallSpeed: 140, pools: [WORDS_LONG] },
  { wave: 8,  durationSec: 30, spawnEverySec: 0.75,fallSpeed: 155, pools: [WORDS_LONG, WORDS_EXPERT] },
  { wave: 9,  durationSec: 30, spawnEverySec: 0.65,fallSpeed: 175, pools: [WORDS_LONG, WORDS_EXPERT] },
  { wave: 10, durationSec: 9999, spawnEverySec: 0.55, fallSpeed: 195, pools: [WORDS_EXPERT] },
];

export function profileForWave(wave: number): WaveProfile {
  if (wave < 1) return profiles[0];
  if (wave > profiles.length) return profiles[profiles.length - 1];
  return profiles[wave - 1];
}

export function pickWord(wave: number): string {
  const p = profileForWave(wave);
  const pool = p.pools[Math.floor(Math.random() * p.pools.length)];
  return pool[Math.floor(Math.random() * pool.length)].toLowerCase();
}
