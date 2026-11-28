/**
 * What the supplier file cannot tell you.
 *
 * A feed gives a title, a price and a paragraph of marketing. It does not give
 * you the thing a person actually needs before spending money: what it is like
 * to live with, what it is *not* for, and the measurement or habit that decides
 * whether it works in your room.
 *
 * Every line below is written against the specs in `catalogue/products.csv` and
 * claims nothing those specs do not support. Where a limit is an inference from
 * the material or the size (untreated wood outdoors, board in a damp loft) it is
 * phrased as an inference, not as a guarantee. Nothing here mentions a warranty,
 * a rating, a review or a test we have not run.
 *
 * A product without an entry fails the build: a page with no original copy is
 * exactly the thin page that gets a shop ignored, and the failure is louder than
 * the mistake.
 */

export interface Editorial {
  /** Two or three sentences on what living with it is actually like. */
  living: string;
  /** The honest boundary — what it is not for. */
  notFor: string;
  /** The measurement, habit or mistake that decides whether it works. */
  tip: string;
}

export const EDITORIAL: Record<string, Editorial> = {
  "HG-1001": {
    living:
      "Open it against a wall and it reads as a small open bookcase; fold it and it is 8cm deep, which is why it survives a move. Bamboo takes a wipe, the tiers are 28cm deep so a dinner plate fits but a roasting tin does not, and the whole thing weighs 2.1kg — one person can carry it up a flight of stairs without a second trip.",
    notFor:
      "It is not a bookcase. 15kg per shelf is a stack of pans or about twenty paperbacks; a shelf of hardbacks plus a plant will bow it.",
    tip: "Measure the wall first: open it needs a clear 60cm, and the feet splay slightly wider than the top, so a 60cm gap between a radiator and a door frame will not take it.",
  },
  "HG-1002": {
    living:
      "50cm is the size that opens a hallway without becoming the thing everyone notices — large enough to check a coat, small enough to hang above a console table. The oak rim is 3cm deep, so it sits close to the wall rather than projecting into a corridor, and the plain glass edge keeps the reflection clean instead of bevelled.",
    notFor:
      "It is not a bathroom mirror. Bare oak and a steamy room end with water marks in the grain that no amount of glass cleaner removes.",
    tip: "Hang it with the centre at roughly eye height — about 1.55m in most homes — and use two fixings: 2.8kg of glass pulling on one screw is how mirrors fall.",
  },
  "HG-1003": {
    living:
      "A sweep movement means the second hand glides, so there is no tick to hear at 3am from the next room — the reason people replace clocks more often than they replace anything else on a wall. The dial is matte rather than glazed, which keeps it readable from a sofa at 30cm across without glare from a window.",
    notFor:
      "It is not radio-controlled. Expect it to drift a minute or two over a year and to need setting twice — once when you hang it, once when the clocks change.",
    tip: "One AA battery, not supplied. A cheap cell is fine; a rechargeable at 1.2V will run it slowly and you will blame the movement.",
  },
  "HG-1004": {
    living:
      "A solid oak top on a powder-coated steel frame, 45cm wide and 50cm high — the height that lines up with the arm of most sofas — so it works as a side table rather than a stand you have to reach down to. It arrives flat-packed with the Allen key in the box, which means the same key gets it apart again when you move.",
    notFor:
      "It is not a plant stand for anything that gets watered in place: oiled oak marks under a wet saucer, and the ring does not come out.",
    tip: "Check the gap between the sofa arm and the wall first. 45cm is narrower than most side tables; measure the space you actually have, not the table you are replacing.",
  },
  "HG-2001": {
    living:
      "350ml is a mug you can carry one-handed, not a bucket — the size that gets used for tea, coffee and the soup you eat at a desk. The speckled glaze hides the tea staining that turns plain white mugs grey within a year, and four stack into the height of two because the handles are set wide.",
    notFor:
      "It is not the start of a dinner service. Four mugs, one glaze, no plates — if you want everything to match, this is the wrong place to start.",
    tip: "Dishwasher and microwave safe, which is the only claim worth checking on a mug: run it through once before you decide you like it, because a glaze that is going to craze does it early.",
  },
  "HG-2002": {
    living:
      "End-grain oak is the board that gives under a knife instead of dulling it, and the juice groove is deep enough to hold the liquid from a rested chicken rather than letting it run onto the counter. The recessed grip means you can lift a 1.8kg board with one hand while the other holds the pan.",
    notFor:
      "It is not dishwasher-safe and it is not meant to be. A cycle will pull the oil out, open the grain and split the glue lines within a month.",
    tip: "Hand wash, dry upright, and re-oil monthly with any food-safe oil — five minutes with a cloth. At 38cm it is wider than the sink in most flats, so wash it at an angle rather than trying to submerge it.",
  },
  "HG-2003": {
    living:
      "Borosilicate takes flavours without holding them, which is why water from a glass bottle tastes of water and water from a steel one tastes of the last thing that was in it. The silicone sleeve is there for the one drop that matters, and the bamboo cap seals tight enough to go in a bag horizontally.",
    notFor:
      "It is not a flask. It holds cold for 12 hours and it will not hold heat — and at 420g empty, it is not the bottle you hand a child for the walk to school.",
    tip: "Hand wash the bottle, not the cap: bamboo left soaking swells, and a swollen cap stops seating. The 7cm base fits a standard cup holder, which is the measurement that decides most car journeys.",
  },
  "HG-2004": {
    living:
      "Two shallow 24cm bowls that hold a serving of pasta or a salad for two, and stack inside each other in the cupboard. The reactive glaze means the slate colour pools and breaks over the rim, so they look like pottery rather than a product, and stoneware holds heat long enough that a bowl of chilli is still warm at the bottom.",
    notFor:
      "The pair will not match exactly — that is what reactive glazing does, and if mismatched bowls will annoy you every time you open the cupboard, buy plain ones.",
    tip: "Dishwasher safe, but stack them with a cloth between if your cupboard is tight: stoneware chips against stoneware, not against the shelf.",
  },
  "HG-3001": {
    living:
      "A drainage hole and a matching saucer, which sounds like the bare minimum and is the thing half the planters sold online leave out. 18cm across takes a 15cm nursery pot with room for the root ball to grow for a season, and the reactive glaze gives each one a slightly different break of colour.",
    notFor:
      "It is an indoor pot, not a frost-proof planter. Glazed stoneware left out through a hard winter will craze, so treat a sheltered doorstep as the limit.",
    tip: "Take the pot you are repotting to the tape measure before you buy: a 15cm nursery pot is 15cm at the *top*, and a plant with a wide spread needs the size above.",
  },
  "HG-3002": {
    living:
      "A solid brass pump throws a mist fine enough to raise humidity without soaking the leaves and running down onto the windowsill — the difference between misting a fern and drowning it. 200ml is about a week of daily use on a shelf of small plants, and brass dulls into a finish rather than wearing out.",
    notFor:
      "It is a mister, not a watering can. If the plant needs the compost soaked, this will take ten minutes and you will give up.",
    tip: "Empty it before you store it — the care note says so for a reason, and it is the pump seal that suffers, not the brass. Fill with filtered water if your kettle furs.",
  },
  "HG-3003": {
    living:
      "Untreated cedar weathers to grey instead of rotting, so it looks better in its third year than its first. The squirrel baffle does the job it can — it stops the climb from below — and 1kg of seed is roughly a week in a busy garden, which sets the refill habit.",
    notFor:
      "The baffle is not a promise. A squirrel that can jump from a fence three feet away will land above it, and no feeder design solves that.",
    tip: "Rinse and refill monthly, more in wet weather: damp seed is what makes a feeder a health hazard for the birds you were trying to help.",
  },
  "HG-3004": {
    living:
      "40mm of foam under your knees turns twenty minutes of weeding into something you can stand up from, and the waterproof base means wet grass does not soak through to your trousers. The carry handle is a strap you can hook on a fork, so it comes out of the shed with the tools rather than being forgotten.",
    notFor:
      "It covers your knees, not your shins. Kneel on it, do not sit back on your heels for an hour, and it is the right size for a border — not for laying a patio.",
    tip: "Wipe it clean and stand it on edge to dry. Foam left wet against a shed floor goes mouldy from the inside and the smell never leaves.",
  },
  "HG-4001": {
    living:
      "Warm to cool on one control, a battery that lasts 12 hours at the dim end, and a 3cm fold — the combination that makes it a desk lamp you can take to another desk. It remembers the brightness you left it on, so the 6am setting does not blast you in the face at 11pm.",
    notFor:
      "It is a task lamp for one person at one desk, and it is out of stock as I write this. It is not room lighting, and the 12-hour figure is the low end of the dimmer, not full brightness.",
    tip: "USB-C charging means the cable you already have for a phone will do — check the plug, though: a 5W charger will take most of a day to fill it.",
  },
  "HG-4002": {
    living:
      "A 2700K bulb is the warm end — closer to a candle than a security light — and the four-hour timer means you switch it on once and it does the rest of the summer evenings by itself. IP44 is the rating that lets it hang under a porch or on a fence post through a British summer without being taken in.",
    notFor:
      "It is splash-proof, not submersible, and it is not a floodlight. Three AA batteries driving a warm bulb is atmosphere, not illumination for a path.",
    tip: "Hang it where you can reach it without a ladder: the timer needs restarting when the batteries go, and that is every few weeks of daily use.",
  },
  "HG-4003": {
    living:
      "The point of a plug-in sconce is that it needs no electrician: the fabric cable runs down the wall to a socket and the inline switch sits where your hand already goes. 30cm tall and 12cm out from the wall, it lights a corner without taking the table space a lamp would.",
    notFor:
      "It is not a wired fitting. If you want the cable hidden inside the wall, this is the wrong product and an electrician is the right next step.",
    tip: "The bulb is not in the box: it takes one E14, and a warm LED at 2700K is what the linen shade is designed around. Check you have a socket within reach of the cable before you commit to the wall.",
  },
  "HG-4004": {
    living:
      "2200K is the colour of the last hour before dark, and dimmed down it is enough to cross a landing without waking anyone. The dusk sensor makes it a light you never touch: it comes on when the room dims, which is exactly what a child's room at 3am needs.",
    notFor:
      "It is a glow, not a reading light. Anything that needs you to see detail needs the lamp next to it.",
    tip: "Point the sensor at the room, not at the window: a night light that sees the street lights come on will run its battery flat before morning.",
  },
  "HG-5001": {
    living:
      "Stonewashed cotton with a knotted fringe, 900g — heavy enough to stay where you put it on a sofa, light enough to be the throw you reach for in July as well as January. It gets softer every wash rather than pilling, which is the difference between stonewashed and merely soft.",
    notFor:
      "At 130 x 170cm it is a throw, not a bedspread. On a double bed it covers a diagonal, and if you want it to drape the whole mattress you need two.",
    tip: "Machine wash at 30 and skip the tumble dryer: cotton at this weight shrinks a few centimetres in heat, and the fringe is the first thing to knot.",
  },
  "HG-5002": {
    living:
      "Stonewashed linen with a hidden zip is the pillowcase that stays on — no envelope flap working loose at 2am — and linen's whole argument is the one you notice in summer: it moves moisture instead of holding it, so you turn over onto a cool patch rather than a damp one.",
    notFor:
      "Cover only, sold as a pair, no pillows. And the washed finish means the sage is soft rather than saturated; it will not match a strong green painted wall.",
    tip: "Check the pillow, not the listing: 50 x 75cm is the standard UK size, but plenty of cheap pillows are 48 x 74 and will leave the linen baggy.",
  },
  "HG-5003": {
    living:
      "Waffle weave dries in a fraction of the time terry does, so four towels do the work of six on a rail that never quite dries anything. The set covers it: two bath, two hand, one purchase, no mismatched leftovers from three different shops.",
    notFor:
      "Waffle feels thinner in the hand than a heavy terry towel, and if you want a towel that wraps like a dressing gown this is the wrong weave.",
    tip: "Wash at 40 before the first use — it fluffs the waffle up and takes the mill finish off. Bath size is 70 x 130cm, which is a bath sheet only if you are short.",
  },
  "HG-5004": {
    living:
      "The point of a cotton protector is that it does not rustle, and the point of a waterproof backing on cotton is that it does not feel like a plastic sheet under the fitted sheet. 35cm is a deep skirt, which is what stops it riding up the corners overnight.",
    notFor:
      "It will not swallow a deep mattress *plus* a thick topper. Measure the whole stack before you order and go a size up if it is close.",
    tip: "Measure the depth of the mattress, not the bed: a 25cm mattress and a 5cm topper is 30cm, and 35cm is enough — a 40cm mattress is not.",
  },
  "HG-6001": {
    living:
      "Nesting sizes of 30, 25 and 20cm cover the three jobs a basket actually has: the big one for throws, the middle for the shelf that collects everything, the small one for keys. Cut-out handles mean you can lift one full without tipping it against your hip, and the cotton liners lift out.",
    notFor:
      "Hand-woven rattan is not a toy box for a dog and it is not for a bathroom — steam softens the weave and the shape goes.",
    tip: "Spot clean the liners as the care note says: cotton shrinks in a machine wash and the liner that fit on day one will not fit afterwards.",
  },
  "HG-6002": {
    living:
      "76cm long and 38cm high, it is a seat at the end of a bed or under a window that also swallows the bedding, the cables and the paperwork nobody has a drawer for. Folded flat when empty it goes behind a wardrobe, which is why it survives the move to a smaller flat.",
    notFor:
      "60kg is a person sitting down, not a step ladder. Stand on it to reach a shelf and the board under the lid is what takes the load.",
    tip: "Check the height against your bed base: at 38cm it lines up with most divan bases, and sits too low next to a tall frame to be useful as a seat.",
  },
  "HG-6003": {
    living:
      "40 x 30 x 25cm is sized to a shelf, a wardrobe top or the boot of a hatchback, and the hinged lid means one hand opens it while the other holds what is going in. The label holder is the small feature that stops three identical boxes becoming a guessing game.",
    notFor:
      "Recycled board is not waterproof. A garage or an unheated loft in winter is where these go soft at the corners and lose the shape that makes them stack.",
    tip: "Write on the label before you fill it, not after. And weigh it before you put it on a high shelf: board boxes are for light, bulky things, so books belong lower down.",
  },
  "HG-6004": {
    living:
      "The zip opens three sides, so you reach the back of the bag without emptying it onto the floor first — the failure of every under-bed bag ever made. Castors do the rest: pull it out with a toe rather than dragging 15cm of bedding across a carpet.",
    notFor:
      "Castors need a hard floor. On a deep carpet the bag ploughs instead of rolling, and on a divan with a low frame it will not clear the base.",
    tip: "Measure the gap under the frame with the bed made — 15cm plus castors is more than it looks, and a valance takes another centimetre.",
  },
  "HG-7001": {
    living:
      "A memory-foam base under a bolster is the shape that older dogs and long-legged ones both settle in: the foam takes the pressure off hips and elbows, the bolster gives something to rest a chin on. The cover comes off and goes in at 30, which is the setting that matters in a house with a wet dog.",
    notFor:
      "Medium is 80 x 60cm — a spaniel, a small lurcher, a terrier with ambitions. A Labrador will use it as a headrest.",
    tip: "Measure the dog nose to tail base while it is asleep, then add 15cm. Buying by the bed they came with is how people end up with a second bed.",
  },
  "HG-7002": {
    living:
      "Stoneware at 780g does not slide: the bowl stays where you put it while a dog drinks from the side, and the silicone ring underneath is there for the last push across a tiled floor. 700ml is a proper water bowl for a medium dog and a food bowl for a large one.",
    notFor:
      "No non-slip ring grips on a wet floor, so if yours drinks like it is emptying a bucket, put a mat under it.",
    tip: "Dishwasher safe, and worth running through before the first use. Fill it, leave it, and see where the water line sits: a deep bowl means less refilling and more splash.",
  },
  "HG-7003": {
    living:
      "Tight cotton rope, knotted core, 35cm — long enough for two hands and a dog, and cotton rather than synthetic because a rope that frays into strands is a rope a dog can swallow. It is the toy that survives the week the soft ones do not.",
    notFor:
      "It is a tug toy, not a chew toy. Left alone with it, a determined chewer will eat the rope, and that is a vet visit rather than a replacement.",
    tip: "Tug, then put it away. Machine washable, and worth washing: rope holds saliva and the smell is what makes it the favourite.",
  },
  "HG-7004": {
    living:
      "A waterproof base and a roll-up with a carry strap make it the mat that lives in the boot: 60 x 90cm of familiar smell on a strange floor, which is most of what settles a dog in a pub or a holiday let.",
    notFor:
      "It is a mat, not a bed. For a Labrador it is somewhere to lie down for an hour, not somewhere to sleep the night.",
    tip: "Roll it with the waterproof side out and the strap holds it at the size of a sleeping bag. Wipe, do not machine wash: the PVC backing is what fails first in a drum.",
  },
  "HG-8001": {
    living:
      "Twelve hardened bits in a folding holder, a magnetic tip to hold the screw you cannot see, and a handle sized for a hand rather than a display case. It lives in a kitchen drawer and covers flat-pack furniture, a plug and a door handle without a trip to a shop.",
    notFor:
      "Twelve bits is furniture and household, not bikes and not cars. A bottom bracket or a seized engine bolt needs the proper tool and leverage this does not have.",
    tip: "Wipe with an oily cloth before you put it away — chrome vanadium rusts in a shed faster than it wears out, and a rusty bit chews screw heads.",
  },
  "HG-8002": {
    living:
      "A 5m blade with a magnetic hook is the tape measure you use alone: hook it on a steel edge, walk to the far end, and the lock holds at full extension instead of sliding back at the moment you look away. The belt clip is the reason it is still in the room when you need it.",
    notFor:
      "It is not a laser measure. Across a room on your own it will sag in the middle, and 5m means a hallway is one measurement and a garden is not.",
    tip: "Measure inside corners with the body of the tape, not the hook: the case length is written on the side, and adding it is the difference between a shelf that fits and one that does not.",
  },
  "HG-8003": {
    living:
      "Wraparound lenses that fit over ordinary glasses are the pair people actually wear, because the alternative is taking your glasses off to drill a hole. Anti-fog matters in a cold garage more than impact rating does, and 60g is light enough to forget you have them pushed up.",
    notFor:
      "They are for dust, splashes and chips at home. They are not a substitute for the rated eyewear a workplace risk assessment asks for.",
    tip: "Rinse and air dry. Anti-fog is a coating, and a hot wash or a rub with a dry cloth takes it off in a fortnight — then they fog and you blame the glasses.",
  },
  "HG-8004": {
    living:
      "Sixty pieces covering the four ways people hang a picture — hook and nail, D-rings, wire, and a small level — in a box that survives being opened more than once. Most of the job is knowing which fixing the wall wants, and having all of them in one place is the point.",
    notFor:
      "Sixty pieces is one heavy frame or a gallery wall of small ones. It is not a fixing kit for plasterboard holding 15kg, and it is not for masonry that needs a drill.",
    tip: "Hang the heaviest thing on two hooks, not one, and use the level before the nail rather than after. Mark both hook positions from the frame's own D-rings, not from the top of the frame.",
  },
};

/** The editorial entry for a SKU, or `undefined` when nobody has written one. */
export const editorialFor = (sku: string): Editorial | undefined => EDITORIAL[sku];
