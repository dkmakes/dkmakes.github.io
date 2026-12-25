/*
  Our Recipe Box: recipe data.
  To add a recipe, add an object to RECIPES (and, optionally, an illustration to ART).

  Quantity markers in recipe text (scaled with the amount):
    [[v:2.75]]  cups/spoons, shown as a fraction (2¾)
    [[n:2]]     countable items (eggs, sachets), shown to the nearest ½
    [[g:70]]    weight, shown as "70 g"
  A range uses a dash inside the marker: [[g:60-90]].
  Unmarked numbers (oven temperatures, minutes, tin sizes, per-piece portions) never change.
*/
const CATS = {
  Cookies:{ko:"쿠키",c:"#c97b2a"},
  Cakes:{ko:"케이크",c:"#8a4f9e"},
  Bread:{ko:"빵",c:"#2f7fb5"},
  Frosting:{ko:"프로스팅",c:"#d0577b"},
  Sauces:{ko:"소스",c:"#c4372c"},
  Sides:{ko:"반찬·김치",c:"#3f8f3a"},
  Noodles:{ko:"면",c:"#b0893a"},
  Breakfast:{ko:"브런치",c:"#d98a1f"}
};

const RECIPES = [
{
 id:"popovers", art:"popover", title:"Popovers", ko:"팝오버", sub:"Fox Run popover pan · muffins soufflés", cat:"Bread",
 base:6, unit:{en:"popovers", ko:"개"}, makesNote:"about",
 preheat:"450°F (230°C, 210°C fan) at the start, with the buttered popover pan inside; pans must be hot before the batter goes in", chill:"None",
 scaleNote:"Fill each cup only half full; for more popovers, bake in batches. Baking times stay the same.",
 source:{name:"Fox Run popover pan leaflet"},
 groups:[{items:[
  "[[n:2]] eggs (about [[g:100]])",
  "[[v:1]] cup milk ([[g:240]]), plus a little more if needed",
  "[[v:1]] tablespoon butter, melted ([[g:14]]), plus extra for the pan",
  "[[v:1]] cup all-purpose flour, Type 550 ([[g:125]])",
  "[[v:0.25]] teaspoon salt ([[g:1.5]])"
 ]}],
 steps:[
  "Preheat the oven to 450°F (230°C, 210°C fan). Butter the popover pan and put it in the oven to heat up.",
  "Beat the eggs in a bowl until light.",
  "Add the milk, melted butter, flour and salt and beat until just blended: about 30 seconds with an electric mixer or 15 seconds in a blender. Don't overbeat.",
  "The batter should be like heavy cream (Schlagsahne). Add a little more milk if it is too thick.",
  "Take out the hot pan and fill each cup about half full.",
  "Bake 20 minutes, then lower the oven to 350°F (175°C, 155°C fan). Bake 20 minutes more.",
  "Test one popover before taking them all out: they often look done before they really are. It should be crisp and brown outside, tender and moist inside."
 ],
 notes:[
  "The secret: never overbeat the batter, and make sure the popovers are fully baked.",
  "Yield depends on your pan; a standard popover pan has 6 cups.",
  "Grams are our conversions; the leaflet gives cups and spoons only."
 ]
},
{
 id:"carrot-cake-cookies", art:"carrot", title:"Carrot Cake Cookies", ko:"당근 케이크 쿠키", sub:"Butter or oil", cat:"Cookies",
 base:24, unit:{en:"cookies", ko:"개"}, makesNote:"about",
 preheat:"350°F (175°C, 155°C fan): before mixing (butter) or while the dough chills (oil)", chill:"Butter: none · Oil: dough 30–60 min",
 scaleNote:"Cookie size and baking time stay the same; only the number of trays changes.",
 source:{name:"Le Crème de la Crumb", url:"https://www.lecremedelacrumb.com/carrot-cake-cookies/"},
 groups:[
  {name:"Cookies", items:[
   "[[v:2.75]] cups all-purpose flour, Type 550 ([[g:345]])",
   "[[v:1]] teaspoon baking soda ([[g:5]])",
   "[[v:0.75]] teaspoon salt ([[g:4]])",
   "[[v:2]] teaspoons cinnamon ([[g:5]])",
   "[[v:1]] cup butter, room temperature but slightly firm ([[g:227]]), or [[v:0.75]] cup vegetable oil ([[g:165]])",
   "[[v:0.75]] cup sugar ([[g:150]])",
   "[[v:0.75]] cup brown sugar, packed ([[g:165]])",
   "[[v:2]] teaspoons vanilla ([[g:8]])",
   "[[n:2]] large eggs (about [[g:100]])",
   "[[v:1.5]] cups finely grated carrots, about [[n:4]] medium ([[g:165]])"
  ]},
  {name:"Brown butter cream cheese frosting", items:[
   "[[v:4]] tablespoons butter ([[g:56]])",
   "[[v:2]] ounces cream cheese, softened ([[g:57]])",
   "[[v:3]] cups powdered sugar ([[g:360]])",
   "[[v:1]] teaspoon vanilla ([[g:4]])",
   "[[v:4-6]] tablespoons milk, as needed ([[g:60-90]])"
  ]}
 ],
 steps:[
  "Whisk the flour, baking soda, salt and cinnamon in a medium bowl.",
  "Butter: beat the butter and both sugars 2–3 minutes until light and fluffy, then beat in the vanilla and eggs. Oil: whisk the oil, both sugars, vanilla and eggs about 1 minute until glossy. Either way, stir in the carrots.",
  "Fold the dry ingredients into the wet until no flour streaks remain. Don't overmix.",
  "Oil version only: cover and chill the dough 30–60 minutes while the oven heats. Butter dough goes straight on the tray.",
  "Drop 2-tablespoon portions onto a greased or lined tray, 5–7 cm apart.",
  "Bake 10–12 minutes, until the edges start to brown and the tops look dry. Cool 5 minutes on the tray, then on a rack.",
  "For the frosting, melt the butter over medium-low heat, stirring 2–4 minutes until deep golden-brown. Mix it with the cream cheese, then beat in the powdered sugar a little at a time. Add the vanilla, then milk 1 tablespoon at a time until spreadable.",
  "Frost only once the cookies are completely cool. Store airtight at room temperature for up to 5 days."
 ],
 notes:[
  "Oil version: if the dough is still very loose after chilling, add [[v:2-4]] tablespoons flour ([[g:15-30]]).",
  "Butter tastes richer; oil gives softer, moister, more cake-like cookies that stay soft longer.",
  "Grate fresh carrots yourself; pre-shredded ones are too dry.",
  "Reviewers suggest more spice (extra cinnamon, a pinch of nutmeg or allspice) and say half the powdered sugar is plenty.",
  "Optional: [[v:0.25-0.5]] cup chopped walnuts or pecans ([[g:30-60]]) in the dough or on the frosting."
 ]
},
{
 id:"cream-cheese-frosting", art:"frosting", title:"Cream Cheese Frosting for Cookies", ko:"크림치즈 프로스팅", cat:"Frosting",
 base:24, unit:{en:"cookies frosted", ko:"개 분량"}, makesNote:"",
 preheat:"None", chill:"None, unless piping (15–20 min if using milk)",
 scaleNote:"",
 source:{name:"Chef Lindsey Farr", url:"https://cheflindseyfarr.com/cream-cheese-frosting-for-cookies/"},
 groups:[{items:[
  "[[v:0.5]] cup unsalted butter, softened ([[g:113]])",
  "[[v:3.5]] tablespoons full-fat cream cheese, softened ([[g:50]])",
  "[[v:2]] cups powdered sugar ([[g:227]])",
  "[[v:1]] teaspoon vanilla ([[g:4]])",
  "[[v:2]] tablespoons heavy cream or Schlagsahne ([[g:32]]), or [[v:1]] tablespoon full-fat milk ([[g:15]]), plus more as needed"
 ]}],
 steps:[
  "Cream the butter and cream cheese with a paddle until smooth.",
  "Slowly add the powdered sugar, then the vanilla, and beat until light and smooth.",
  "Switch to the whisk, add the cream (or milk) and whisk on high until fluffy. With milk, add extra 1 teaspoon at a time only if needed.",
  "Frost straight away, or chill briefly if piping."
 ],
 notes:[
  "The cream loosens the frosting and makes it fluffy; leave it out for a thicker frosting.",
  "Milk thins faster than cream, so start small. The result is slightly softer and less rich.",
  "Use full-fat block cream cheese; whipped cream cheese makes it too loose."
 ]
},
{
 id:"marble-cake", art:"marble", title:"Marble Cake", ko:"마블 케이크 · Marmorkuchen", cat:"Cakes",
 base:16, unit:{en:"pieces", ko:"조각"}, makesNote:"1 bundt cake (24 cm tin),",
 preheat:"350°F (180°C, 160°C fan) at the start, tin greased and floured", chill:"None; cool fully before glazing",
 scaleNote:"This cake is sized for a 24 cm bundt tin. A different amount needs a different tin: for half, use a small loaf tin and start checking at about 35 minutes; for double, bake two cakes.",
 source:{name:"German cookbook (Marmorkuchen + Rührteig p. 11)"},
 groups:[
  {name:"Batter", items:[
   "[[g:250]] soft butter (weiche Butter), plus extra for the tin",
   "[[g:250]] sugar (Zucker)",
   "[[n:1]] sachet vanilla sugar (Vanillezucker, [[g:8]])",
   "1 pinch salt",
   "[[n:4]] eggs, size M (about [[g:200]])",
   "[[g:300]] flour, Type 405 (standard German Mehl), plus extra for the tin",
   "[[v:1]] teaspoon baking powder (Backpulver, [[g:4]])",
   "[[v:2-3]] tablespoons milk, if needed ([[g:30-45]])",
   "[[v:3]] tablespoons cocoa powder (Kakaopulver, [[g:20]])",
   "[[g:75]] white couverture (weiße Kuvertüre), finely chopped"
  ]},
  {name:"Topping", items:[
   "[[g:200]] dark cake glaze (dunkle Kuchenglasur)",
   "[[g:25]] white couverture, for shavings"
  ]}
 ],
 steps:[
  "Preheat the oven. Grease the bundt tin with butter, dust with flour and tap out the excess.",
  "Beat the soft butter on high speed until smooth. Gradually beat in the sugar, vanilla sugar and salt.",
  "Add the eggs one at a time, beating about 30 seconds each, until thick and pale golden.",
  "Mix the flour and baking powder, sift over the butter mixture and fold in briefly on medium speed, in portions. Don't overmix.",
  "The batter should drop heavily from a spoon. If it is too stiff, stir in the milk.",
  "Divide the batter in half. Stir the cocoa into one half and the chopped white couverture into the other.",
  "Spoon the light batter into the tin, then the dark batter on top. Draw a fork through in a spiral to marble it.",
  "Bake on the second rack from the bottom for 50–60 minutes. From 50 minutes, test with a wooden skewer: it is done when no batter sticks.",
  "Rest 10 minutes, loosen the edges with a knife, turn out onto a rack and cool completely.",
  "Melt the glaze as the packet says and coat the cake. Shave the remaining [[g:25]] white couverture with a large knife, scatter over the wet glaze and let it set."
 ],
 notes:[
  "The butter must be truly soft; take it out a couple of hours ahead.",
  "Vanillezucker, Kuvertüre and Kuchenglasur are all in the baking aisle of German supermarkets.",
  "Type 405 is the usual flour for German cakes; Type 550 also works and gives a slightly firmer crumb.",
  "About 385 kcal per piece."
 ]
},
{
 id:"pb-yogurt-cookies", art:"pb", title:"Peanut Butter Yogurt Cookies", ko:"땅콩버터 요거트 쿠키", sub:"Dark chocolate · regular yogurt, less sugar", cat:"Cookies",
 base:15, unit:{en:"cookies", ko:"개"}, makesNote:"about",
 preheat:"350°F (175°C, 155°C fan) at the start; line a tray", chill:"None",
 scaleNote:"Cookie size and baking time stay the same; only the number of trays changes.",
 source:{name:"The Healthy Epicurean", url:"https://thehealthyepicurean.com/peanut-butter-yogurt-cookies-with-dark-chocolate/"},
 groups:[{items:[
  "[[v:1.5]] cups creamy peanut butter, not the oil-on-top kind ([[g:390]])",
  "[[v:0.5]] cup regular plain yogurt ([[g:120]])",
  "[[v:1]] teaspoon vanilla extract ([[g:4]])",
  "[[v:0.333]] cup dark brown sugar, lightly packed ([[g:70]])",
  "[[v:6]] tablespoons rolled oats ([[g:35]]), plus [[v:2-3]] tablespoons ([[g:10-15]]) if the batter is runny",
  "[[v:3]] tablespoons all-purpose flour, Type 550 ([[g:23]])",
  "[[n:2]] large eggs (about [[g:100]])",
  "[[v:1]] teaspoon baking soda ([[g:5]])",
  "[[v:1]] teaspoon coarse salt ([[g:5]]), or [[v:0.75]] teaspoon fine salt ([[g:4]])",
  "[[v:0.5]] cup dark chocolate chips or chunks ([[g:85]])",
  "Flaky sea salt for sprinkling, optional"
 ]}],
 steps:[
  "Preheat the oven and line the tray.",
  "Beat the peanut butter, yogurt and vanilla until fluffy.",
  "Mix in the brown sugar, oats and flour until well combined.",
  "Beat in the eggs one at a time.",
  "Mix in the baking soda and salt. If the batter looks runny, add the extra oats.",
  "Fold in the chocolate.",
  "Scoop dollops onto the tray, 2.5–5 cm apart. Sprinkle with flaky salt if using.",
  "Bake 10–15 minutes, checking from 8 minutes, until the tops just start to crack.",
  "Cool on the tray a few minutes before moving; they are very tender when hot."
 ],
 notes:[
  "For a texture closer to the original (Greek yogurt), strain about [[v:0.75]] cup ([[g:180]]) regular yogurt in a sieve lined with kitchen paper for 30–60 minutes, then measure [[v:0.5]] cup and skip the flour.",
  "Keep the sugar at about this ratio; much less and the cookies turn dry and crumbly.",
  "Store airtight at room temperature or in the fridge up to a week; freezes for about 2 months."
 ]
},
{
 id:"buttermilk-biscuits", art:"biscuit", title:"Flaky Buttermilk Biscuits", ko:"버터밀크 비스킷", cat:"Bread",
 base:10, unit:{en:"biscuits", ko:"개"}, makesNote:"about",
 preheat:"425°F (220°C, 200°C fan) at the start", chill:"Freeze cubed butter 15 min first",
 scaleNote:"Biscuit size and baking time stay the same. For a double batch, use a large baking tray instead of the 25 cm pan.",
 source:{name:"Sally's Baking Addiction", url:"https://sallysbakingaddiction.com/flaky-buttermilk-biscuits/"},
 groups:[
  {items:[
   "[[v:2.5]] cups all-purpose flour, Type 550, spooned and levelled ([[g:313]]), plus extra for dusting",
   "[[v:1]] tablespoon baking powder (Backpulver, [[g:12]])",
   "[[v:0.5]] teaspoon baking soda (Natron, [[g:3]])",
   "[[v:1]] teaspoon salt ([[g:6]])",
   "[[v:0.5]] cup unsalted butter, cubed and very cold ([[g:113]])",
   "[[v:1.125]] cups cold buttermilk (Buttermilch, [[g:270]]): [[v:1]] cup ([[g:240]]) for the dough, [[v:2]] tablespoons ([[g:30]]) for brushing",
   "[[v:2]] teaspoons honey ([[g:14]])"
  ]},
  {name:"Honey butter topping (optional)", items:[
   "[[v:2]] tablespoons butter, melted ([[g:28]])",
   "[[v:1]] tablespoon honey ([[g:21]])"
  ]}
 ],
 steps:[
  "Preheat the oven.",
  "Whisk the flour, baking powder, baking soda and salt. Cut in the frozen butter with a pastry cutter or food processor until it looks like coarse crumbs.",
  "Make a well, pour in [[v:1]] cup ([[g:240]]) buttermilk and drizzle over the honey. Fold until the dough just comes together; it should be shaggy with some wet spots. Don't overwork it.",
  "Turn out onto a floured surface and pat into a 2 cm thick rectangle. Fold one side to the centre, then the other side over it. Turn 90°, flatten to 2 cm again and repeat. Do this 3 times, ending with a 2 cm rectangle.",
  "Cut straight down with a 6–7.5 cm cutter; don't twist, or the biscuits won't rise. Re-roll the scraps. Place the biscuits touching in a 25 cm cast-iron pan or on a lined baking tray.",
  "Brush the tops with the remaining [[v:2]] tablespoons ([[g:30]]) buttermilk. Bake 18–20 minutes, until golden.",
  "For the topping, whisk the melted butter and honey and brush over the warm biscuits. Serve warm."
 ],
 notes:[
  "No buttermilk: for each cup, put 2 teaspoons lemon juice or white vinegar (10 g) in a measuring jug, top up to 1 cup (240 g) with whole milk, stir and wait 5 minutes.",
  "Grating the frozen butter on a box grater is a quick alternative to cubing.",
  "Make ahead: after step 4, wrap and refrigerate up to 2 days, or freeze up to 3 months (thaw overnight in the fridge), then cut and bake.",
  "Baked biscuits keep 5 days covered, or 3 months frozen."
 ]
},
{
 id:"oil-noodle-sauce", art:"noodle", title:"Oil Noodle Sauce", ko:"기름 국수 소스", cat:"Sauces",
 base:6, unit:{en:"servings", ko:"인분"}, makesNote:"",
 preheat:"None", chill:"None",
 scaleNote:"",
 source:{name:"Our own recipe"},
 groups:[{items:[
  "[[v:10]] tablespoons chilli oil (고추기름, [[g:130]])",
  "[[v:1]] tablespoon sesame oil (참기름, [[g:13]])",
  "[[v:1]] teaspoon MSG ([[g:4]])",
  "[[v:1]] teaspoon tuna sauce (참치액, [[g:6]])",
  "[[v:0.5]] teaspoon vinegar (식초, [[g:2.5]])"
 ]}],
 steps:[
  "Stir all the ingredients together until the MSG dissolves.",
  "Toss with freshly cooked, drained noodles, about 25 g sauce per serving."
 ],
 notes:[]
},
{
 id:"napa-geotjeori", art:"geotjeori", title:"Fresh Napa Cabbage Kimchi", ko:"알배추 겉절이", sub:"Geotjeori", cat:"Sides",
 base:300, unit:{en:"g napa cabbage", ko:"g 알배추"}, makesNote:"",
 preheat:"None", chill:"None; eat straight away or chill up to 2–3 days",
 scaleNote:"",
 source:{name:"Our own recipe"},
 groups:[{items:[
  "[[g:300]] baby napa cabbage (알배추)",
  "[[g:21]] gochugaru, Korean chilli flakes (고춧가루, [[v:3]] tablespoons)",
  "[[g:12]] sugar (설탕, [[v:1]] tablespoon)",
  "[[g:36]] anchovy fish sauce (멸치액젓, [[v:2]] tablespoons)",
  "[[g:18]] tuna sauce (참치액, [[v:1]] tablespoon)",
  "[[g:40]] maesil-cheong, green plum syrup (매실청, [[v:2]] tablespoons)",
  "[[g:15]] minced garlic (다진 마늘, [[v:1]] tablespoon)",
  "[[g:30]] chives or spring onions (쪽파), or to taste",
  "[[g:4]] sesame oil (참기름, about [[v:1]] teaspoon) and [[g:3]] toasted sesame seeds (통깨, about [[v:1]] teaspoon), or to taste"
 ]}],
 steps:[
  "Separate the cabbage leaves, wash and drain well. Tear or cut into bite-sized pieces and pat dry; extra water dilutes the seasoning.",
  "Cut the chives into 3–4 cm lengths.",
  "Mix the gochugaru, sugar, anchovy fish sauce, tuna sauce, maesil-cheong and garlic in a large bowl. Leave 5 minutes so the chilli flakes soften.",
  "Add the cabbage and chives and toss gently by hand (wear gloves) until every leaf is coated.",
  "Finish with a drizzle of sesame oil and a sprinkle of sesame seeds. Serve straight away."
 ],
 notes:[
  "The original list gives ingredients only; the method above is the usual way to make geotjeori. Chives, sesame oil and sesame seeds were \"to taste\" in the original; the grams are a starting point.",
  "For softer leaves, salt the cut cabbage with about [[g:15]] coarse salt ([[v:1]] tablespoon) for 20–30 minutes, rinse once and drain well, then taste before adding all the fish sauce.",
  "Geotjeori is best fresh; it releases water and turns sour within a few days."
 ]
},
{
 id:"kalguksu-noodles", art:"kalguksu", title:"Hand-cut Kalguksu Noodles", ko:"칼국수 면", cat:"Noodles",
 base:4, unit:{en:"servings", ko:"인분"}, makesNote:"",
 preheat:"None", chill:"Dough 1 hour in the fridge",
 scaleNote:"",
 source:{name:"Our own recipe"},
 groups:[{items:[
  "[[v:3]] cups plain flour, Type 550 (밀가루, [[g:375]]), plus extra for dusting",
  "[[g:4.5]] salt (소금, about [[v:0.75]] teaspoon)",
  "[[v:1.5]] tablespoons cooking oil (식용유, [[g:20]])",
  "[[n:21]] eating spoons lukewarm water (미지근한 물, 밥숟가락, about [[g:210]] or [[v:14]] tablespoons)"
 ]}],
 steps:[
  "Mix the flour and salt in a bowl. Add the oil and lukewarm water and stir with chopsticks until shaggy.",
  "Knead by hand for about 10 minutes until smooth and elastic. If it sticks badly, dust with a little flour.",
  "Wrap the dough or put it in a bag and chill for 1 hour.",
  "Dust the worktop generously with flour and roll the dough out flat and thin, about 2 mm.",
  "Dust the sheet well with flour, then fold it over several times into a long flat stack.",
  "Cut across with a knife into 3–5 mm strips. Shake the noodles loose straight away and toss with a little flour so they don't stick."
 ],
 notes:[
  "Ratio: 1 cup flour to 7 eating spoons (밥숟가락, about 10 ml each) of water, about 56% water. Measuring spoons are bigger: use about 4½ tablespoons (70 g) per cup instead, or the dough will be too wet.",
  "Salt and oil are scaled up 1.5× from the earlier 250 g flour version.",
  "Cook in boiling broth or water for about 4–5 minutes, until the noodles float and are tender. Shake off the excess flour first for a clearer broth.",
  "Uncooked noodles can be frozen in portions, well floured; cook from frozen."
 ]
},
{
 id:"chai-cookies", art:"chai", title:"Chai Cookies", ko:"차이 쿠키", sub:"Brown butter · chai sugar", cat:"Cookies",
 base:17, unit:{en:"cookies", ko:"개"}, makesNote:"",
 preheat:"350°F (175°C, 155°C fan): turn on while the dough rests (step 6), not at the start", chill:"Brown butter cools about 40 min (fridge, stir every 10 min); dough rests 10 min",
 scaleNote:"Cookie size and baking time stay the same; only the number of trays changes (6 cookies per tray).",
 source:{name:"Stephanie's Sweets", url:"https://stephaniessweets.com/chai-cookies/"},
 groups:[
  {name:"Cookies", items:[
   "[[v:18]] tablespoons unsalted butter (1 cup plus 2 tablespoons, [[g:255]])",
   "[[v:2.667]] cups all-purpose flour, Type 550, spooned and levelled ([[g:333]])",
   "[[v:1]] tablespoon cornstarch (Speisestärke, [[g:8]])",
   "[[v:1]] teaspoon baking soda (Natron, [[g:5]])",
   "[[v:1]] teaspoon salt ([[g:6]])",
   "[[v:2]] teaspoons ground cinnamon ([[g:5]])",
   "[[v:1]] teaspoon ground ginger ([[g:2]])",
   "[[v:0.25]] teaspoon ground nutmeg ([[g:0.5]])",
   "[[v:0.5]] teaspoon ground cardamom ([[g:1]])",
   "[[v:0.25]] teaspoon ground cloves ([[g:0.5]])",
   "[[v:1.5]] cups granulated sugar ([[g:300]])",
   "[[n:2]] large eggs, room temperature (about [[g:100]])",
   "[[v:1]] teaspoon pure vanilla extract ([[g:4]])"
  ]},
  {name:"Chai sugar", items:[
   "[[v:0.5]] cup granulated sugar ([[g:100]])",
   "[[v:1]] teaspoon ground cinnamon ([[g:2.5]])",
   "[[v:0.5]] teaspoon ground ginger ([[g:1]])",
   "[[v:0.25]] teaspoon ground nutmeg ([[g:0.5]])",
   "[[v:0.25]] teaspoon ground cardamom ([[g:0.5]])",
   "[[v:0.25]] teaspoon ground cloves ([[g:0.5]])"
  ]}
 ],
 steps:[
  "Brown the butter in a large frying pan until the milk solids separate and turn amber. Watch closely; it happens quickly.",
  "Pour the brown butter into a bowl and cool for about 40 minutes. To speed it up, refrigerate and stir every 10 minutes until cool.",
  "Sift the flour, cornstarch, baking soda, salt and all the cookie spices into a medium bowl.",
  "In a large bowl, whisk the cooled brown butter with the sugar, eggs and vanilla.",
  "Add the dry ingredients and mix with a spatula until combined. The dough will be thick.",
  "Preheat the oven and line two baking trays with baking paper. Let the dough rest 10 minutes to reduce spreading.",
  "Mix the chai sugar in a bowl. Scoop the dough with a large cookie scoop and roll each ball in the chai sugar.",
  "Place 6 balls on each tray and bake 13–15 minutes, until the edges are lightly golden.",
  "Rest the cookies on the hot tray for 6 minutes, then roll the tops in the chai sugar again. Cool on a rack."
 ],
 notes:[
  "Spoon and level the flour, or weigh it; packed flour makes the cookies dry.",
  "Take the eggs out about 2 hours ahead so they are at room temperature.",
  "Grams are our conversions; the original gives cups and spoons only."
 ]
},
{
 id:"french-crepes", art:"crepe", title:"Classic French Crepes", ko:"프렌치 크레이프", sub:"Sweet or savoury", cat:"Breakfast",
 base:10, unit:{en:"crepes", ko:"장"}, makesNote:"about",
 preheat:"None (25 cm non-stick pan over medium heat when cooking)", chill:"Batter rests 20–30 min, or up to 2 days in the fridge",
 scaleNote:"Each crepe uses ¼ cup (60 ml) batter in a 25 cm pan; only the number of crepes changes.",
 source:{name:"The Flavor Bender", url:"https://www.theflavorbender.com/classic-french-crepes/"},
 groups:[
  {name:"Batter", items:[
   "[[v:1.25]] cups milk (10 fl oz, [[g:300]])",
   "[[n:3]] large eggs (about [[g:150]])",
   "[[v:2]] tablespoons oil ([[g:26]]) or melted butter ([[g:28]])",
   "[[v:2]] teaspoons sugar ([[g:8]]) for savoury crepes, or [[v:3]] tablespoons ([[g:37]]) for sweet crepes",
   "[[v:0.5]] teaspoon kosher salt ([[g:2]])",
   "[[v:4]] ounces all-purpose flour, Type 550 (scant [[v:1]] cup, [[g:113]])"
  ]},
  {name:"To cook", items:[
   "[[v:2]] tablespoons softened butter or oil ([[g:28]]), plus more as needed"
  ]},
  {name:"Lemon and sugar crepes (optional)", items:[
   "[[n:1-2]] lemons, sliced thickly or cut into wedges",
   "[[v:0.25]] cup vanilla sugar (Vanillezucker, [[g:50]])",
   "Whipped cream"
  ]}
 ],
 steps:[
  "Whisk the milk and eggs in a jug until combined, then whisk in the oil or melted butter.",
  "Put the flour, salt and sugar in a large bowl. Add about [[v:0.75-1]] cup ([[g:180-240]]) of the liquid and mix gently into a smooth paste, just a few seconds.",
  "Add the rest of the liquid and mix to a smooth, thin batter. (Or blend everything for a few seconds, flour last.)",
  "Cover and rest at least 20–30 minutes. The batter keeps in the fridge overnight, up to 2 days.",
  "Heat a 25 cm non-stick pan over medium heat and brush it with butter.",
  "Stir the batter, pour in ¼ cup (60 ml) and swirl to coat the base evenly, edges first, then the centre.",
  "Extra soft: cook about 30 seconds until just set with no browning, then slide out (or flip for a few seconds). Classic: cook about 40 seconds until the edges brown and crisp, flip and cook 10–15 seconds more.",
  "Repeat with the rest of the batter, buttering the pan as needed and stirring the batter each time. Stack the crepes on a plate.",
  "Lemon and sugar crepes: sprinkle about 1 teaspoon sugar over half a crepe, fold in half and then into quarters. Serve with lemon to squeeze over and whipped cream."
 ],
 notes:[
  "4 oz flour is a scant cup; weigh it if you can. The 8 oz = 1 cup rule is only for liquids.",
  "To rewarm a stack, cover with a plate and microwave about 30 seconds, then lift the plate off quickly so they don't go soggy.",
  "Grams other than the flour are our conversions."
 ]
},
{
 id:"brown-sugar-chai-cookies", art:"chai", title:"Brown Sugar Chai Cookies", ko:"브라운슈거 차이 쿠키", sub:"Adjusted for a 250 g block of butter", cat:"Cookies",
 base:20, unit:{en:"cookies", ko:"개"}, makesNote:"about",
 preheat:"350°F (175°C, 155°C fan): turn on once the brown butter has firmed up (step 3)", chill:"Brown butter in the fridge until solid but still soft, roughly 1–2 hours",
 scaleNote:"Cookie size (2-tablespoon scoop) and baking time stay the same; only the number of trays changes (8 per tray).",
 source:{name:"In Bloom Bakery", url:"https://inbloombakery.com/chai-cookies/"},
 groups:[
  {name:"Spiced sugar (for rolling)", items:[
   "[[v:6]] tablespoons granulated sugar ([[g:75]])",
   "[[v:0.5]] teaspoon ground cinnamon ([[g:1]])",
   "[[v:0.25]] teaspoon ground ginger ([[g:0.5]])",
   "[[v:0.125]] teaspoon ground allspice (Piment, [[g:0.3]])",
   "[[v:0.125]] teaspoon ground nutmeg ([[g:0.3]])",
   "[[v:0.25]] teaspoon ground cardamom ([[g:0.5]])",
   "1 pinch ground cloves"
  ]},
  {name:"Cookies", items:[
   "[[g:250]] unsalted butter (about [[v:1.125]] cups)",
   "[[v:1.75]] cups all-purpose flour, Type 550, spooned and levelled ([[g:223]])",
   "[[v:2.75]] teaspoons ground cinnamon, scant ([[g:7]])",
   "[[v:1.25]] teaspoons ground ginger, heaped ([[g:2.5]])",
   "[[v:0.5]] teaspoon ground allspice, scant (Piment, [[g:1]])",
   "[[v:0.5]] teaspoon ground nutmeg, scant ([[g:1]])",
   "[[v:1]] teaspoon ground cardamom, scant ([[g:2]])",
   "[[v:0.25]] teaspoon ground cloves, scant ([[g:0.5]])",
   "[[v:0.5]] teaspoon baking powder, scant (Backpulver, [[g:2]])",
   "[[v:0.5]] teaspoon baking soda, scant (Natron, [[g:2.5]])",
   "[[v:0.5]] teaspoon salt, scant ([[g:2.5]])",
   "[[v:1.125]] cups light brown sugar, packed ([[g:246]])",
   "[[n:3.5]] yolks from large eggs, room temperature (about [[g:60]])",
   "[[v:1.75]] teaspoons vanilla extract ([[g:7]])",
   "[[v:1.25]] teaspoons heavy cream (Schlagsahne, [[g:7]])",
   "[[v:1.25]] teaspoons molasses (Melasse or Zuckerrübensirup, [[g:9]])"
  ]}
 ],
 steps:[
  "Spiced sugar: whisk the sugar with all its spices in a small bowl.",
  "Brown the butter over medium heat until it foams, smells nutty and turns brown, 5–8 minutes. Pour into a small bowl and refrigerate until completely cool and solid but still soft enough to press.",
  "Preheat the oven and line two baking trays with baking paper.",
  "Whisk the flour, cookie spices, baking soda, baking powder and salt in a medium bowl.",
  "Beat the cooled brown butter on high for about 1 minute until fluffy. Add the brown sugar and beat on high about 2 minutes until creamy.",
  "Beat in the egg yolks, vanilla, cream and molasses on medium for 1 minute until pale and fluffy, scraping down the bowl.",
  "Add the dry ingredients and mix on low just until combined.",
  "Scoop 2-tablespoon portions, roll into balls and roll each in the spiced sugar.",
  "Bake 8 per tray for 11–12 minutes. Rest 5 minutes on the tray, then cool completely on a rack."
 ],
 notes:[
  "Scaled from the original (280 g butter, 22 cookies) by 0.89 to use one 250 g block; the spiced sugar is kept at the full amount so there is plenty for rolling.",
  "At the original amount (1 block of butter), use 3 yolks plus half a yolk. Half a yolk: beat the fourth yolk with a fork and add about half (8–9 g). Using all 4 yolks also works; the cookies are just slightly richer.",
  "Weigh the flour for the most consistent results.",
  "Optional icing from the original FAQ: powdered sugar, a pinch of nutmeg and a little eggnog, mixed thick."
 ]
},
{
 id:"overnight-sourdough", art:"sourdough", title:"Overnight Sourdough Loaf", ko:"사워도우 빵", sub:"Workday schedule · fridge proof", cat:"Bread",
 base:1, unit:{en:"loaf", ko:"개"}, makesNote:"about 950 g dough",
 preheat:"480°F (250°C) with a lidded Dutch oven inside, 45 minutes before baking", chill:"Shaped loaf in the fridge overnight, 10–20 hours",
 scaleNote:"For 2 loaves, divide the dough after bulk and bake one at a time; baking times stay the same.",
 source:{name:"Our own recipe"},
 groups:[
  {name:"Levain (starter feed)", items:[
   "[[g:25]] active starter",
   "[[g:50]] flour, Type 550",
   "[[g:50]] lukewarm water (about 28–30°C / 82–86°F)"
  ]},
  {name:"Dough", items:[
   "[[g:450]] bread flour, Type 550",
   "[[g:50]] wholemeal flour, Type 1050 or Vollkorn",
   "[[g:350]] water ([[g:330]] to start, [[g:20]] held back)",
   "[[g:100]] levain (from above)",
   "[[g:10]] salt"
  ]}
 ],
 steps:[
  "Feed the levain 8–10 hours before you plan to mix (for example, before leaving for work). Mark the jar level with a rubber band and keep it in the warmest spot you have, away from cold windowsills. It is ready when roughly doubled, domed and bubbly.",
  "Mix both flours with 330 g water until no dry bits remain. Cover and rest 30 minutes.",
  "Add 100 g levain, the salt and the remaining 20 g water. Squeeze and fold 3–4 minutes until fully combined.",
  "Do 4 sets of stretch and folds, 30 minutes apart. With wet hands, lift one side of the dough, stretch it up and fold it over; turn the bowl and repeat on all four sides.",
  "Bulk rise, covered, in a warm spot (24–26°C / 75–79°F), about 3–4 hours from mixing in. An oven switched off with only the light on works well; check it with a thermometer. It is ready when grown 50–75%, domed on top, bubbly at the sides and wobbly when the bowl is moved.",
  "Pre-shape into a loose round and rest 15 minutes. Shape tightly and place seam side up in a floured banneton or a bowl lined with a well-floured tea towel.",
  "Cover and refrigerate overnight, 10–20 hours. Bake in the morning or after work the next day.",
  "Preheat the oven to 480°F (250°C) with the lidded Dutch oven inside for 45 minutes. Turn the loaf out onto baking paper, score it and bake straight from the fridge: 20 minutes with the lid on, then 20–25 minutes lid off at 450°F (230°C) until deep brown.",
  "Cool on a rack for at least 1 hour before slicing."
 ],
 notes:[
  "Cold kitchen: use warmer water (up to 30°C / 86°F) for both the levain and the dough, and give the bulk rise a warm spot. Judge bulk by how the dough looks, not by the clock.",
  "Levain peaked and fell before you were ready to mix: feed 1:3:3 next time (20 g starter, 60 g flour, 60 g water). Levain slow to double: use warmer water or a warmer spot.",
  "Bulk still slow late in the evening: shape anyway and give it the full fridge time. The long cold proof makes up for some of the lost rise.",
  "The leftover levain (about 25 g) becomes your starter: keep it in the fridge between bakes."
 ]
},
{
 id:"fluffy-waffles", art:"waffle", title:"Fluffy Homemade Waffles", ko:"폭신한 와플", sub:"Whipped egg whites", cat:"Breakfast",
 base:6, unit:{en:"servings", ko:"인분"}, makesNote:"",
 preheat:"Waffle iron at the start (400°F / 200°C if it has a gauge); oven at 200°F (95°C) to keep waffles warm", chill:"None",
 scaleNote:"Cook time per waffle stays the same; only the number of batches changes.",
 source:{name:"Spend With Pennies", url:"https://www.spendwithpennies.com/fluffy-homemade-waffle-recipe/"},
 groups:[{items:[
  "[[v:2]] cups all-purpose flour, Type 550 ([[g:250]])",
  "[[v:2]] tablespoons granulated sugar ([[g:25]])",
  "[[v:1]] tablespoon baking powder (Backpulver, [[g:12]])",
  "[[v:0.5]] teaspoon salt ([[g:3]])",
  "[[n:2]] large eggs, separated, room temperature (about [[g:100]])",
  "[[v:1.667]] cups milk ([[g:400]])",
  "[[v:0.333]] cup unsalted butter, melted ([[g:75]]), or vegetable oil ([[g:67]])",
  "[[v:1]] teaspoon vanilla extract ([[g:4]])"
 ]}],
 steps:[
  "Preheat the waffle iron as the manufacturer says, or to 400°F (200°C) if it has a temperature gauge.",
  "Whisk the flour, sugar, baking powder and salt in a large bowl.",
  "In a small bowl, mix the egg yolks, milk, melted butter and vanilla.",
  "In a clean bowl, beat the egg whites on medium-high until stiff peaks form.",
  "Stir the yolk mixture into the dry ingredients until just combined; the batter should be slightly lumpy. Gently fold in the whipped whites.",
  "Lightly oil the iron. Spoon in enough batter to nearly reach the edges, close the lid and cook 3–5 minutes, until golden brown.",
  "Keep finished waffles warm in a 200°F (95°C) oven while you cook the rest."
 ],
 notes:[
  "Salted butter: leave out the salt.",
  "No time to whip the whites: reduce the milk to [[v:1.5]] cups ([[g:360]]) and add the whole eggs to the butter mixture.",
  "Buttermilk waffles: use buttermilk (Buttermilch) instead of milk, reduce the baking powder to [[v:1.5]] teaspoons ([[g:6]]) and add [[v:0.5]] teaspoon baking soda (Natron, [[g:2.5]]).",
  "Wipe the iron with a little oil rather than cooking spray.",
  "Store leftovers in the fridge for a few days or freeze for a few months; reheat in a toaster.",
  "Grams are our conversions; the original gives cups and spoons only."
 ]
},
{
 id:"chewy-chai-gingerbread", art:"gingerchai", title:"Chewy Chai Gingerbread", ko:"쫀득한 차이 진저브레드", sub:"Chai tea glaze", cat:"Cookies",
 base:36, unit:{en:"cookies", ko:"개"}, makesNote:"about",
 preheat:"350°F (175°C, 155°C fan): turn on after the dough has rested (step 4), not at the start", chill:"Dough rests 30 min at room temperature (or wrapped in the fridge up to 2 days)",
 scaleNote:"Cookie size (2.5 cm balls) and baking time stay the same; only the number of trays changes. Bake one tray at a time.",
 source:{name:"Shared recipe"},
 groups:[
  {name:"Cookies", items:[
   "[[v:2]] cups all-purpose flour, Type 550 ([[g:260]])",
   "[[v:1]] teaspoon baking soda (Natron, [[g:5]])",
   "[[v:0.5]] teaspoon fine salt ([[g:3]])",
   "[[v:0.5]] cup granulated sugar ([[g:100]])",
   "[[v:3.75]] teaspoons ground chai spice blend ([[g:8]]), shop-bought or mixed below",
   "[[v:0.5]] cup grapeseed, canola (Rapsöl) or other neutral oil ([[g:96]])",
   "[[n:1]] large egg (about [[g:50]])",
   "[[v:0.333]] cup molasses, not blackstrap (Melasse or Zuckerrübensirup, [[g:117]])"
  ]},
  {name:"Homemade chai spice blend", items:[
   "[[v:2]] teaspoons ground ginger ([[g:4]])",
   "[[v:1]] teaspoon ground cardamom ([[g:2]])",
   "[[v:0.5]] teaspoon ground cinnamon ([[g:1]])",
   "[[v:0.125]] teaspoon ground cloves ([[g:0.3]])",
   "[[v:0.125]] teaspoon freshly ground black pepper ([[g:0.3]])"
  ]},
  {name:"Glaze", items:[
   "[[v:1.5]] cups powdered sugar (Puderzucker, [[g:180]])",
   "1 pinch fine salt",
   "[[v:2]] tablespoons brewed chai tea, room temperature ([[g:30]]), plus more as needed"
  ]}
 ],
 steps:[
  "Whisk the flour, baking soda and salt in a small bowl.",
  "In a medium bowl, whisk the sugar and chai spice to break up any clumps. Whisk in the oil until smooth, then the egg until just combined, then the molasses until smooth.",
  "Add the dry ingredients and stir gently with a spatula until no flour remains.",
  "Let the dough rest at room temperature for at least 30 minutes so the flour hydrates and the dough is less sticky. (Or wrap and refrigerate up to 2 days.)",
  "Preheat the oven with a rack in the centre. Line 2 baking trays with baking paper.",
  "Roll the dough into 2.5 cm (1-inch) balls and space them 5 cm apart on the trays.",
  "Bake one tray at a time until the tops are dry, puffed and cracked, about 10 minutes. Cool completely on the trays.",
  "Glaze: mix the powdered sugar and salt, add the tea and stir until smooth. It should be runny but not thin; add more tea 1 teaspoon at a time if needed.",
  "Drizzle over the cooled cookies and let set."
 ],
 notes:[
  "The spice blend makes exactly 3¾ teaspoons, the amount the cookies need.",
  "Plain cookies keep up to 3 days airtight; glazed cookies are best the day they are glazed.",
  "Grams for baking soda, salt, spice, egg and tea are our conversions; the rest are from the recipe."
 ]
},
{
 id:"lemon-yogurt-cake", art:"lemonloaf", title:"Lemon Yogurt Cake", ko:"레몬 요거트 케이크", sub:"Loaf with lemon syrup and glaze", cat:"Cakes",
 base:10, unit:{en:"slices", ko:"조각"}, makesNote:"1 loaf (22 × 11 cm tin),",
 preheat:"350°F (175°C, 155°C fan) at the start; tin greased, base lined, floured", chill:"None; cool before glazing",
 scaleNote:"Sized for one 22 × 11 cm (8½ × 4¼ in) loaf tin. For double, bake two loaves; for half, use a small loaf tin and start checking at about 35 minutes.",
 source:{name:"Barefoot Contessa at Home, p. 168"},
 groups:[
  {name:"Cake", items:[
   "[[v:1.5]] cups all-purpose flour, Type 550 ([[g:188]])",
   "[[v:2]] teaspoons baking powder (Backpulver, [[g:8]])",
   "[[v:0.5]] teaspoon kosher salt ([[g:2]])",
   "[[v:1]] cup plain whole-milk yogurt ([[g:245]])",
   "[[v:1.333]] cups sugar, divided ([[g:267]]): [[v:1]] cup ([[g:200]]) for the cake, [[v:0.333]] cup ([[g:67]]) for the syrup",
   "[[n:3]] extra-large eggs (about [[g:170]])",
   "[[v:2]] teaspoons grated lemon zest, from 2 lemons ([[g:4]])",
   "[[v:0.5]] teaspoon pure vanilla extract ([[g:2]])",
   "[[v:0.5]] cup vegetable oil ([[g:110]])",
   "[[v:0.333]] cup freshly squeezed lemon juice ([[g:80]])"
  ]},
  {name:"Glaze", items:[
   "[[v:1]] cup confectioners' sugar (Puderzucker, [[g:120]])",
   "[[v:2]] tablespoons freshly squeezed lemon juice ([[g:30]])"
  ]}
 ],
 steps:[
  "Preheat the oven. Grease a 22 × 11 cm loaf tin, line the base with baking paper, then grease and flour it.",
  "Sift the flour, baking powder and salt into a bowl.",
  "In another bowl, whisk the yogurt, [[v:1]] cup ([[g:200]]) sugar, eggs, lemon zest and vanilla.",
  "Slowly whisk the dry ingredients into the wet ones. Fold in the oil with a spatula until fully mixed in.",
  "Pour into the tin and bake about 50 minutes, until a skewer in the centre comes out clean.",
  "Meanwhile, heat the [[v:0.333]] cup ([[g:80]]) lemon juice with the remaining [[v:0.333]] cup ([[g:67]]) sugar in a small pan until the sugar dissolves and the syrup is clear.",
  "Cool the cake in the tin for 10 minutes, then set it on a rack over a tray. While it is still warm, pour the lemon syrup over and let it soak in. Cool.",
  "Glaze: mix the powdered sugar and lemon juice and pour over the cooled cake."
 ],
 notes:[
  "No electric mixer needed; a whisk and spatula are enough.",
  "Extra-large eggs: in Germany use 3 size L eggs plus a spoonful of a fourth, or about 170 g beaten egg.",
  "Grams are our conversions; the book gives cups and spoons only."
 ]
},
{
 id:"pumpkin-chocolate-chip-cookies", art:"pumpkincookie", title:"Pumpkin Chocolate Chip Cookies", ko:"펌킨 초코칩 쿠키", sub:"Soft and cakey, no mixer", cat:"Cookies",
 base:24, unit:{en:"cookies", ko:"개"}, makesNote:"about",
 preheat:"375°F (190°C, 170°C fan) at the start; line a tray", chill:"None",
 scaleNote:"Cookie size and baking time stay the same; only the number of trays changes.",
 source:{name:"Tastes Better From Scratch", url:"https://tastesbetterfromscratch.com/pumpkin-chocolate-chip-cookies/"},
 groups:[{items:[
  "[[v:1]] cup granulated sugar ([[g:200]])",
  "[[v:0.5]] cup vegetable or canola oil (Rapsöl, [[g:110]])",
  "[[v:1]] teaspoon milk ([[g:5]])",
  "[[n:1]] large egg (about [[g:50]])",
  "[[v:1]] teaspoon vanilla extract ([[g:4]])",
  "[[v:1]] cup canned or homemade pumpkin purée ([[g:245]])",
  "[[v:2]] cups all-purpose flour, Type 550 ([[g:250]])",
  "[[v:1.5]] teaspoons ground cinnamon ([[g:3]])",
  "[[v:0.5]] teaspoon salt ([[g:3]])",
  "[[v:2]] teaspoons baking powder (Backpulver, [[g:8]])",
  "[[v:1]] teaspoon baking soda (Natron, [[g:5]])",
  "[[v:1.5]] cups semi-sweet or milk chocolate chips ([[g:260]])"
 ]}],
 steps:[
  "Preheat the oven and line a baking tray with baking paper (or grease it lightly).",
  "Stir the sugar and oil together in a mixing bowl.",
  "Add the egg, milk, pumpkin and vanilla and mix until smooth.",
  "In a separate bowl, combine the flour, cinnamon, salt, baking powder and baking soda.",
  "Add the dry ingredients and the chocolate chips to the wet ingredients and stir just until combined.",
  "Drop large spoonfuls of dough onto the tray.",
  "Bake 10–12 minutes, until the tops are no longer glossy. Larger bakery-size cookies take 12–15 minutes and make about 18–20."
 ],
 notes:[
  "Store in the fridge or freeze up to 2 months; at room temperature the tops turn sticky.",
  "Oil, milk, egg and vanilla grams are our conversions; the rest are from the recipe."
 ]
},
{
 id:"blueberry-streusel-muffins", art:"bbmuffin", title:"Blueberry Muffins with Streusel", ko:"블루베리 스트로이젤 머핀", sub:"Sally's muffins + half-batch streusel", cat:"Breakfast",
 base:12, unit:{en:"muffins", ko:"개"}, makesNote:"",
 preheat:"425°F (220°C, 200°C fan) at the start; drops to 350°F (175°C, 155°C fan) after 5 minutes of baking", chill:"None",
 scaleNote:"One batch fills a 12-cup muffin tin. For more, bake in batches; baking times stay the same.",
 source:{name:"Sally's Baking Addiction (muffins) + Butter Be Ready (streusel, halved)", url:"https://sallysbakingaddiction.com/blueberry-muffins/"},
 groups:[
  {name:"Streusel topping (half batch)", items:[
   "[[v:0.5]] cup all-purpose flour, Type 550 ([[g:63]])",
   "[[v:2.667]] tablespoons granulated sugar ([[g:33]])",
   "[[v:2.667]] tablespoons packed brown sugar ([[g:37]])",
   "[[v:0.75]] teaspoon ground cinnamon ([[g:2]])",
   "[[v:0.25]] cup butter, melted ([[g:57]])"
  ]},
  {name:"Muffins", items:[
   "[[v:1.75]] cups all-purpose flour, Type 550, spooned and levelled ([[g:219]])",
   "[[v:1]] teaspoon baking soda (Natron, [[g:5]])",
   "[[v:1]] teaspoon baking powder (Backpulver, [[g:4]])",
   "[[v:0.5]] teaspoon salt ([[g:3]])",
   "[[v:0.5]] cup unsalted butter, softened ([[g:113]])",
   "[[v:0.5]] cup granulated sugar ([[g:100]])",
   "[[v:0.25]] cup packed brown sugar ([[g:50]])",
   "[[v:0.5]] cup sour cream or plain yogurt, room temperature ([[g:120]])",
   "[[n:2]] large eggs, room temperature (about [[g:100]])",
   "[[v:1.5]] teaspoons pure vanilla extract ([[g:6]])",
   "[[v:0.25]] cup milk, room temperature ([[g:60]])",
   "[[v:1.5]] cups fresh or frozen blueberries ([[g:210]])"
  ]}
 ],
 steps:[
  "Preheat the oven to 425°F (220°C, 200°C fan). Line a 12-cup muffin tin with paper cases.",
  "Streusel: mix the flour, both sugars and cinnamon. Pour in the melted butter and stir (or rub with your fingers) into coarse, sandy crumbs. Set aside.",
  "Whisk the flour, baking soda, baking powder and salt in a large bowl.",
  "Beat the butter and both sugars on medium-high for about 3 minutes until creamy. Beat in the sour cream (or yogurt), eggs and vanilla on medium.",
  "On low, add the dry ingredients until almost combined, then add the milk and mix until just combined. Fold in the blueberries (frozen ones straight from the freezer).",
  "Fill each case all the way to the top. Sprinkle a generous spoonful of streusel over each and press it down gently so it sticks.",
  "Bake 5 minutes at 425°F (220°C), then turn the oven down to 350°F (175°C, 155°C fan) without opening the door. Bake another 16–19 minutes, until a toothpick in the centre comes out clean.",
  "Cool 5–10 minutes in the tin, then move to a rack."
 ],
 notes:[
  "Sally's original topping (½ cup brown sugar, ½ cup chopped walnuts, 1 tsp cinnamon) is replaced here by half of Butter Be Ready's streusel.",
  "No sour cream and milk: use [[v:0.75]] cup buttermilk ([[g:180]]) instead of both.",
  "Keep a few days at room temperature, up to 1 week in the fridge, or freeze up to 3 months.",
  "Jumbo muffins: 5 minutes at 425°F (220°C), then 22–25 minutes at 350°F (175°C). Mini muffins: 12–14 minutes at 350°F (175°C).",
  "Streusel grams and the small-ingredient grams are our conversions."
 ]
},
{
 id:"dutch-baby", art:"dutchbaby", title:"Dutch Baby", ko:"더치 베이비", sub:"Puffy oven pancake", cat:"Breakfast",
 base:1, unit:{en:"pancake (25 cm skillet)", ko:"판"}, makesNote:"",
 preheat:"410°F (210°C, 190°C fan) at the start; lowered to 300°F (150°C, 130°C fan) for the last 5 minutes", chill:"None",
 scaleNote:"One batch fits a 25 cm (10-inch) cast-iron skillet or baking dish. For more, use a second pan or a larger dish; baking times stay about the same.",
 source:{name:"Our recipe card"},
 groups:[
  {items:[
   "[[n:3]] eggs (about [[g:150]])",
   "[[v:0.5]] cup milk ([[g:120]])",
   "[[v:2]] tablespoons sugar ([[g:25]])",
   "[[v:0.5]] cup flour, Type 550 ([[g:63]])",
   "Butter for the pan (amount not given; about [[v:2]] tablespoons, [[g:28]], works well)"
  ]},
  {name:"To serve", items:[
   "Lemon wedges",
   "Powdered sugar (Puderzucker)"
  ]}
 ],
 steps:[
  "Preheat the oven to 410°F (210°C, 190°C fan).",
  "Whisk or blend the eggs, flour, milk and sugar until smooth.",
  "Put the butter in a 25 cm cast-iron skillet (a baking dish also works) and put it in the oven. Watch it: butter can burn quickly.",
  "As soon as the butter has melted, pour the batter into the pan.",
  "Return to the oven and bake about 20 minutes, until puffed and golden brown.",
  "Lower the oven to 300°F (150°C, 130°C fan) and bake about 5 minutes more.",
  "Take it out, cut into wedges, squeeze lemon over and sprinkle with powdered sugar. Serve straight away; it sinks as it cools."
 ],
 notes:[
  "Despite the name, the Dutch Baby is said to come from Germany.",
  "The card doesn't give a butter amount; 2 tablespoons is our suggestion.",
  "Grams are our conversions; the card gives cups and spoons."
 ]
},
{
 id:"cinnamon-rolls", art:"cinroll", title:"Best Cinnamon Rolls", ko:"시나몬 롤", sub:"Cream cheese frosting", cat:"Bread",
 base:9, unit:{en:"large rolls", ko:"개"}, makesNote:"",
 preheat:"350°F (175°C, 155°C fan): turn on during the second rise, not at the start", chill:"None needed. Overnight option: shaped rolls in the fridge up to 18 hours",
 scaleNote:"Sized for a 23 × 23 cm (9 × 9 in) or 28 × 18 cm (11 × 7 in) pan. A double batch fits a 33 × 23 cm (13 × 9 in) pan with the same baking time.",
 source:{name:"Ambitious Kitchen", url:"https://www.ambitiouskitchen.com/best-cinnamon-rolls/"},
 groups:[
  {name:"Dough", items:[
   "[[v:0.75]] cup whole or 2% milk ([[g:180]])",
   "[[v:2.25]] teaspoons instant or active dry yeast (Trockenhefe, [[g:7]])",
   "[[v:0.25]] cup granulated sugar ([[g:50]])",
   "[[v:4]] tablespoons salted butter, melted and cooled ([[g:57]])",
   "[[n:1]] large egg plus [[n:1]] egg yolk, room temperature (about [[g:67]])",
   "[[v:3]] cups bread flour ([[g:360]]), plus more as needed; in Germany Type 812, or Type 550",
   "[[v:0.75]] teaspoon kosher salt ([[g:3]])",
   "Olive oil, for greasing the bowl"
  ]},
  {name:"Filling", items:[
   "[[v:4]] tablespoons salted butter, softened ([[g:57]])",
   "[[v:0.667]] cup packed dark brown sugar ([[g:142]])",
   "[[v:1.5]] tablespoons ground cinnamon ([[g:11]])"
  ]},
  {name:"Cream cheese frosting", items:[
   "[[v:4]] ounces cream cheese, softened ([[g:112]])",
   "[[v:0.75]] cup powdered sugar (Puderzucker, [[g:85]])",
   "[[v:3]] tablespoons salted butter, softened ([[g:42]])",
   "[[v:0.5]] teaspoon vanilla extract ([[g:2]])"
  ]}
 ],
 steps:[
  "Warm the milk to 115°F (46°C), about 45–60 seconds in the microwave. Pour into a stand mixer bowl and sprinkle on the yeast, then add the sugar, melted butter, egg and yolk. (Active dry yeast: first let it foam with the sugar in the warm milk for about 5 minutes.)",
  "Mix on medium for 30 seconds, then stir in the flour and salt by hand until a dough forms.",
  "Knead with the dough hook on medium for 8–10 minutes, until soft and slightly sticky. Too sticky? Add 1–3 tablespoons flour, one at a time. (Or knead by hand on a floured surface.)",
  "First rise: put the dough in an oiled bowl, cover with cling film and a warm towel, and leave 1–1½ hours until doubled.",
  "Roll the dough on a well-floured surface into a 25 × 35 cm (10 × 14 in) rectangle.",
  "Spread the softened butter over it, leaving a 5 mm (¼ in) strip bare along the far short edge. Mix the brown sugar and cinnamon, sprinkle over the butter and rub it in.",
  "Roll up tightly from the other short edge, pinch the seam closed and lay it seam-side down. Trim 1 cm (½ in) off each end, then cut into nine 2.5 cm (1 in) slices with dental floss or a serrated knife.",
  "Second rise: line the pan with baking paper, arrange the rolls, cover and leave 45–60 minutes until doubled and touching. Preheat the oven now.",
  "Bake 20–25 minutes, until golden at the edges. Cool 10 minutes.",
  "Frosting: beat the cream cheese, powdered sugar, butter and vanilla on low for 30 seconds, then on medium-high for 1–2 minutes until smooth. Spread over the warm rolls."
 ],
 notes:[
  "Milk temperature matters: keep it at 105–115°F (40–46°C), like warm bath water. Hotter milk can kill the yeast.",
  "Overnight: after the first rise, shape the rolls, put them in the lined pan, cover and refrigerate up to 18 hours. In the morning leave them at room temperature 30–60 minutes, then bake as above.",
  "Freeze before baking: freeze the shaped rolls in the pan after the first rise; thaw overnight in the fridge, then let rise 30–60 minutes in a warm spot and bake.",
  "Freeze after baking: freeze cooled rolls (unfrosted if you like). Reheat at 350°F (175°C) for 10–15 minutes, or microwave a thawed roll 20–30 seconds.",
  "Keep covered in the fridge up to 5 days; reheat in the microwave in 15-second bursts.",
  "Readers find the 23 cm square pan a tight fit; rolls rolled too tightly or squeezed into a small pan can puff up in the centre.",
  "Bread flour gives the softest rolls; all-purpose (Type 550) works but is a little less fluffy.",
  "Grams for yeast, salt, egg, cinnamon, the frosting butter and vanilla are our conversions."
 ]
},
{
 id:"frittata", art:"frittata", title:"Perfect Frittata", ko:"프리타타", sub:"Potato, bacon, spinach and cheese", cat:"Breakfast",
 base:4, unit:{en:"servings", ko:"인분"}, makesNote:"",
 preheat:"400°F (200°C, 180°C fan) at the start, rack in the middle; grill (broiler) for the last 1–2 minutes if you like", chill:"None",
 scaleNote:"Sized for a 25–30 cm (10–12 in) ovenproof frying pan; serves 4–6. For a double batch use a large baking dish.",
 source:{name:"The Kitchn", url:"https://www.thekitchn.com/how-to-make-a-frittata-cooking-lessons-from-the-kitchn-170717"},
 groups:[{items:[
  "[[n:4]] slices thick-cut bacon (about [[g:227]]), optional",
  "[[n:2]] small waxy potatoes, such as Yukon Gold or festkochend (about [[g:200]])",
  "[[n:2]] cloves garlic (about [[g:6]])",
  "[[v:2]] teaspoons fresh thyme leaves (about [[g:2]]), from a small bunch",
  "[[v:4]] ounces Gruyère, Fontina or cheddar, grated (about [[v:1]] cup, [[g:113]]), optional",
  "[[n:6-8]] large eggs ([[g:300-400]]); use 6 with bacon and cheese",
  "[[v:0.25]] cup heavy cream (Schlagsahne, [[g:60]])",
  "[[v:1]] teaspoon kosher salt ([[g:3]]), divided",
  "[[v:0.25]] teaspoon black pepper ([[g:0.5]])",
  "[[v:2]] cups baby spinach ([[g:57]])",
  "[[v:2]] tablespoons oil ([[g:26]]), only if skipping the bacon"
 ]}],
 steps:[
  "Prep: dice the bacon, peel and thinly slice the potatoes, mince the garlic, pick the thyme leaves and grate the cheese.",
  "Heat the oven with a rack in the middle.",
  "Whisk the eggs, cream and half the salt in a bowl.",
  "Put the bacon in the cold pan and cook over medium-high heat 8–10 minutes until crisp. Drain on kitchen paper and pour off all but 2 tablespoons of fat. (No bacon: heat the oil instead.)",
  "Over medium heat, cook the potatoes with the rest of the salt and the pepper for 4–6 minutes.",
  "Add the garlic, thyme and spinach and cook 30–60 seconds until wilted. Stir the bacon back in.",
  "Spread the vegetables evenly, scatter the cheese over and cook until it just starts to melt.",
  "Pour in the egg mixture and tilt the pan so it settles. Cook 1–2 minutes, until the edges just begin to set.",
  "Bake 8–10 minutes until set. Cut a small slit in the centre: if raw egg runs out, bake a few minutes more. For a browned top, grill (broil) 1–2 minutes.",
  "Cool in the pan for 5 minutes, then slice into wedges."
 ],
 notes:[
  "Basic ratio for any filling: 6 eggs, ¼ cup (60 g) cream, 1 cup (about 113 g) cheese and 2 cups vegetables and/or meat. Double or halve as needed.",
  "A stainless-steel pan works but needs extra oil so the eggs don't stick.",
  "Keeps up to 4 days in an airtight container in the fridge.",
  "Bacon and spinach weights are from the recipe; the rest of the grams are our conversions (potato weight is an estimate for two small potatoes)."
 ]
}
];

/* ---------- Illustrations (each drawn on a 120 × 120 canvas) ---------- */
const ART = {
popover:`<g transform="translate(-4 -32)">
<circle cx="64" cy="92" r="56" fill="#e6f1ec"/><ellipse cx="64" cy="138" rx="40" ry="7" fill="#c9ddd4"/><ellipse cx="64" cy="134" rx="36" ry="6" fill="#fff"/>
<path d="M40 100 L88 100 L82 132 L46 132 Z" fill="#3c86bd"/><path d="M46 100 L49 132 M54 100 L56 132 M62 100 L63 132 M70 100 L70 132 M78 100 L77 132 M85 100 L82 128" stroke="#2a6a99" stroke-width="1.6"/><path d="M40 100 L88 100 L87 105 L41 105 Z" fill="#5aa0d2"/>
<path d="M34 102 C28 84 36 70 48 70 C48 56 60 46 72 50 C86 50 96 62 92 76 C102 82 98 100 92 102 Z" fill="#d98f3a"/><path d="M36 100 C34 92 38 86 44 84 C50 92 60 96 72 96 C82 96 90 92 94 88 C96 94 94 100 92 102 Z" fill="#b86d25"/>
<path d="M48 70 C54 66 60 66 64 70 M72 52 C80 54 84 58 86 64" stroke="#8f5219" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M60 76 C64 72 70 74 72 78" stroke="#8f5219" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M52 60 C56 54 62 52 66 54" stroke="#f6cf8a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 82 C42 78 44 76 47 75" stroke="#f6cf8a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M76 44 L90 44 L92 52 L78 52 Z" fill="#fbe7a1"/><path d="M78 52 L92 52 C92 56 88 58 86 62 C84 58 80 57 78 52 Z" fill="#f6d36b"/><path d="M79 46 L86 46" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>`,
marble:`<g transform="translate(-130 -32)">
<circle cx="190" cy="92" r="56" fill="#f1e8f4"/><ellipse cx="190" cy="138" rx="44" ry="8" fill="#ddd0e2"/><ellipse cx="190" cy="134" rx="40" ry="7" fill="#fff"/>
<path d="M230 112 L240 70" stroke="#9aa3a8" stroke-width="3" stroke-linecap="round"/><path d="M236 74 L238 62 M240 75 L242 63 M244 76 L246 64" stroke="#9aa3a8" stroke-width="1.8" stroke-linecap="round"/>
<path d="M158 132 L222 132 L222 88 L158 68 Z" fill="#f2dcb0"/>
<path d="M162 124 C170 112 182 120 178 106 C174 94 188 92 194 102 C200 112 208 104 206 96 C204 90 212 88 218 96 L218 112 C210 104 206 116 198 116 C188 116 186 106 182 112 C178 120 172 126 162 128 Z" fill="#7a4a2c"/>
<path d="M166 120 C172 114 178 116 176 108 M196 110 C202 112 206 106 210 100" stroke="#5b3420" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="88" r="1.6" fill="#d9bd8a"/><circle cx="170" cy="90" r="1.4" fill="#d9bd8a"/><circle cx="210" cy="124" r="1.4" fill="#d9bd8a"/><circle cx="186" cy="126" r="1.4" fill="#5b3420"/><circle cx="178" cy="98" r="1.3" fill="#5b3420"/>
<path d="M222 132 L222 88 L226 89 L226 130 Z" fill="#dcc193"/>
<path d="M156 66 L224 86 L224 92 C220 92 220 100 216 100 C213 100 213 92 210 92 L196 88 C192 88 192 96 188 96 C185 96 186 86 182 84 L170 80 C166 80 167 88 163 88 C160 88 160 78 156 76 Z" fill="#3b2418"/>
<path d="M160 68 L180 74" stroke="#6b4a36" stroke-width="2" stroke-linecap="round"/>
<path d="M170 70 C174 66 178 68 176 72 M190 76 C194 72 198 74 196 78 M206 80 C210 76 214 78 212 82" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M182 70 L185 71 M200 75 L203 76" stroke="#fff4e0" stroke-width="2" stroke-linecap="round"/></g>`,
noodle:`<g transform="translate(-256 -32)">
<circle cx="316" cy="92" r="56" fill="#fbe6e2"/>
<path d="M320 70 L352 38 M328 74 L358 46" stroke="#a5683e" stroke-width="3.5" stroke-linecap="round"/><path d="M346 44 L352 38 M352 52 L358 46" stroke="#d9a06b" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="316" cy="96" rx="40" ry="10" fill="#f3e7d6"/>
<path d="M282 96 C290 86 296 104 304 94 C312 84 318 104 326 94 C334 84 340 102 350 94" stroke="#f6d690" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M284 100 C292 92 300 106 310 98 C318 90 326 106 336 98 C342 94 346 98 348 100" stroke="#e9c06e" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M290 92 C300 88 306 98 316 92 C326 86 334 96 342 92" stroke="#e2482a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
<circle cx="300" cy="98" r="2.4" fill="#c4372c"/><circle cx="330" cy="92" r="2.2" fill="#c4372c"/><circle cx="318" cy="100" r="1.8" fill="#c4372c"/>
<ellipse cx="304" cy="91" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="322" cy="96" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="336" cy="98" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="296" cy="95" rx="1.6" ry="1" fill="#fff8e6"/>
<circle cx="312" cy="90" r="3" fill="#5fae4f"/><circle cx="312" cy="90" r="1.3" fill="#d8f0c8"/><circle cx="340" cy="94" r="3" fill="#5fae4f"/><circle cx="340" cy="94" r="1.3" fill="#d8f0c8"/><circle cx="292" cy="100" r="2.6" fill="#5fae4f"/><circle cx="292" cy="100" r="1.1" fill="#d8f0c8"/>
<path d="M274 98 H358 C358 122 340 140 316 140 C292 140 274 122 274 98 Z" fill="#fff"/><path d="M274 98 H358 C358 102 357 106 356 108 H276 C275 106 274 102 274 98 Z" fill="#e9eef2"/>
<path d="M280 116 H352" stroke="#2f6fa8" stroke-width="2"/><path d="M284 122 H348" stroke="#2f6fa8" stroke-width="1" stroke-dasharray="3 3"/>
<path d="M300 140 L332 140 L328 146 L304 146 Z" fill="#dfe6ea"/><path d="M286 108 C288 118 294 126 300 130" stroke="#f4f7f9" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
carrot:`<circle cx="60" cy="60" r="56" fill="#fdf1d3"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#efdcb2"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<path d="M88 24 C94 22 100 26 98 32 L74 62 C72 64 70 62 71 60 Z" fill="#f07b22"/><path d="M86 34 L91 36 M81 42 L86 44 M77 50 L81 52" stroke="#d4621a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M93 25 C92 16 96 10 98 8 M95 26 C98 18 104 14 108 14 M96 27 C100 22 106 22 110 24" stroke="#5fae4f" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="76" cy="84" rx="26" ry="13" fill="#a66a33"/><ellipse cx="76" cy="80" rx="26" ry="12" fill="#c98a4b"/>
<ellipse cx="50" cy="94" rx="30" ry="12" fill="#9a5f2c"/><ellipse cx="50" cy="88" rx="30" ry="14" fill="#cf9152"/>
<rect x="28" y="92" width="5" height="2" rx="1" fill="#f07b22"/><rect x="66" y="95" width="5" height="2" rx="1" fill="#f07b22"/><rect x="88" y="82" width="5" height="2" rx="1" fill="#f07b22"/><rect x="94" y="76" width="4" height="2" rx="1" fill="#f07b22"/>
<path d="M28 86 C28 76 40 72 50 72 C62 72 72 76 72 86 C66 90 58 92 50 92 C40 92 32 90 28 86 Z" fill="#fff6ea"/>
<path d="M36 82 C42 78 52 78 58 80 M42 86 C48 84 56 84 62 86" stroke="#ecd9bf" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M44 76 l4 -2 l3 3 l-4 2 Z" fill="#8a5a3b"/><path d="M58 78 l4 -1 l2 3 l-4 1 Z" fill="#8a5a3b"/>
<circle cx="38" cy="84" r="0.9" fill="#b86d25"/><circle cx="52" cy="82" r="0.9" fill="#b86d25"/><circle cx="64" cy="84" r="0.9" fill="#b86d25"/>`,
frosting:`<circle cx="60" cy="60" r="56" fill="#fbe3ea"/><ellipse cx="60" cy="106" rx="38" ry="6" fill="#f0cdd8"/>
<path d="M80 58 L106 26" stroke="#6b8fa3" stroke-width="4" stroke-linecap="round"/>
<path d="M22 70 H98 C98 92 82 104 60 104 C38 104 22 92 22 70 Z" fill="#d0577b"/>
<path d="M30 80 C32 90 38 96 46 100" stroke="#e98aa6" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="70" rx="38" ry="8" fill="#e07a98"/><ellipse cx="60" cy="70" rx="34" ry="6" fill="#fff6ea"/>
<path d="M30 70 C30 58 44 52 52 54 C52 44 60 36 66 38 C64 44 70 48 74 52 C84 52 92 60 90 70 Z" fill="#fff8ef"/>
<path d="M40 64 C48 60 58 60 66 62 M50 56 C56 52 62 52 66 54" stroke="#efdcc8" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M74 66 L84 52 L90 56 L80 70 Z" fill="#c7d3da"/><path d="M77 64 L85 54" stroke="#e8eef1" stroke-width="1.5" stroke-linecap="round"/>`,
pb:`<circle cx="60" cy="60" r="56" fill="#f6ead8"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#e6d2b5"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<rect x="18" y="32" width="22" height="15" rx="2" fill="#4a2c1c"/><path d="M25 32 V47 M33 32 V47 M18 39.5 H40" stroke="#6b4a36" stroke-width="1.4"/>
<g transform="rotate(-30 88 36)"><ellipse cx="82" cy="36" rx="8" ry="10" fill="#e8c27a"/><ellipse cx="94" cy="36" rx="8" ry="10" fill="#e8c27a"/><path d="M78 32 l2 2 M82 28 l2 2 M92 30 l2 2 M96 38 l2 2 M86 42 l2 2" stroke="#c9a05a" stroke-width="1.5" stroke-linecap="round"/></g>
<ellipse cx="58" cy="90" rx="36" ry="13" fill="#b97835"/><ellipse cx="58" cy="83" rx="36" ry="16" fill="#d99a50"/>
<path d="M36 78 L70 90 M44 73 L78 85 M38 90 L70 75 M48 94 L78 79" stroke="#bf7f3a" stroke-width="2" stroke-linecap="round"/>
<path d="M46 80 l5 -2 l2 4 l-5 2 Z M66 82 l4 -1 l1 4 l-4 1 Z M54 90 l5 0 l-1 4 l-4 -1 Z M34 84 l4 -1 l1 3 l-4 1 Z" fill="#3b2418"/>
<rect x="58" y="76" width="2" height="2" fill="#fff"/><rect x="72" y="88" width="2" height="2" fill="#fff"/><rect x="42" y="88" width="2" height="2" fill="#fff"/>
<path d="M28 86 C34 84 36 88 42 86" stroke="#a96a2c" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
biscuit:`<circle cx="60" cy="60" r="56" fill="#e3eef7"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#c9dbe9"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<path d="M93 29 L108 12" stroke="#a5683e" stroke-width="3.5" stroke-linecap="round"/>
<g transform="rotate(45 88 34)"><ellipse cx="88" cy="34" rx="7" ry="10" fill="#e0a24a"/><path d="M81 30 H95 M81 34 H95 M81 38 H95" stroke="#b8792e" stroke-width="1.5"/></g>
<circle cx="84" cy="46" r="2.5" fill="#f2b632"/>
<rect x="20" y="72" width="54" height="26" rx="10" fill="#e9b770"/><path d="M24 81 H70 M24 89 H70" stroke="#c98a4b" stroke-width="2"/><rect x="20" y="70" width="54" height="10" rx="5" fill="#d98f3a"/>
<rect x="50" y="52" width="48" height="24" rx="10" fill="#f0c27f"/><path d="M54 61 H94 M54 68 H94" stroke="#cf9152" stroke-width="2"/><rect x="50" y="50" width="48" height="9" rx="4.5" fill="#d98f3a"/>
<path d="M56 53 H70" stroke="#f6cf8a" stroke-width="2" stroke-linecap="round"/><path d="M26 73 H40" stroke="#f6cf8a" stroke-width="2" stroke-linecap="round"/>
<path d="M60 52 C62 58 58 62 62 66 M78 51 C80 56 76 58 78 62" stroke="#f2b632" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="62" cy="68" r="2" fill="#f2b632"/>`
};
ART.geotjeori = `<circle cx="60" cy="60" r="56" fill="#e6f2e2"/>
<path d="M16 30 C24 26 30 30 34 24" stroke="#4f9e45" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 38 C26 34 32 38 38 32" stroke="#6bb85f" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="68" rx="40" ry="10" fill="#f3ece0"/>
<path d="M28 70 C30 52 44 44 54 48 C58 56 52 66 46 70 Z" fill="#f4f1d8"/><path d="M28 70 C30 58 38 52 46 52" stroke="#e0dcae" stroke-width="2" fill="none"/>
<path d="M44 70 C46 46 62 36 74 42 C76 54 68 64 60 70 Z" fill="#c9e3a4"/><path d="M50 66 C54 54 62 46 70 44" stroke="#f8f6e6" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M62 70 C66 50 82 46 92 54 C90 64 82 68 74 70 Z" fill="#eef0c8"/><path d="M68 68 C72 58 80 52 88 54" stroke="#dcdca6" stroke-width="2" fill="none"/>
<path d="M30 68 C34 60 40 56 46 56 M52 60 C58 52 64 48 70 48 M70 66 C74 60 80 56 86 56" stroke="#d6452c" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/>
<circle cx="40" cy="62" r="1.6" fill="#b8321f"/><circle cx="58" cy="58" r="1.6" fill="#b8321f"/><circle cx="78" cy="60" r="1.6" fill="#b8321f"/><circle cx="66" cy="64" r="1.3" fill="#b8321f"/><circle cx="48" cy="66" r="1.3" fill="#b8321f"/>
<path d="M36 58 L46 50 M60 54 L72 50 M74 62 L84 58" stroke="#4f9e45" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="44" cy="60" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="62" cy="56" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="80" cy="64" rx="1.6" ry="1" fill="#fff8e6"/><ellipse cx="54" cy="64" rx="1.6" ry="1" fill="#fff8e6"/>
<path d="M18 68 H102 C102 92 84 106 60 106 C36 106 18 92 18 68 Z" fill="#fff"/><path d="M18 68 H102 C102 72 101 76 100 78 H20 C19 76 18 72 18 68 Z" fill="#e9eef2"/>
<path d="M26 88 H94" stroke="#3f8f3a" stroke-width="2"/><path d="M30 94 H90" stroke="#3f8f3a" stroke-width="1" stroke-dasharray="3 3"/>
<path d="M44 106 L76 106 L72 112 L48 112 Z" fill="#dfe6ea"/><path d="M28 80 C30 90 36 98 42 102" stroke="#f4f7f9" stroke-width="3" fill="none" stroke-linecap="round"/>`;
ART.kalguksu = `<circle cx="60" cy="60" r="56" fill="#f6eedb"/>
<rect x="14" y="66" width="92" height="34" rx="6" fill="#c99a5b"/><rect x="14" y="62" width="92" height="32" rx="6" fill="#e2b877"/>
<path d="M20 70 H100 M20 78 H100 M20 86 H100" stroke="#d4a764" stroke-width="1.2"/>
<path d="M24 72 C30 66 34 78 40 72 C46 66 50 78 56 72" stroke="#fbf3df" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M24 80 C30 74 34 86 40 80 C46 74 50 86 56 80" stroke="#f3e6c4" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M28 88 C34 82 38 92 44 86 C48 82 52 90 56 86" stroke="#fbf3df" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="60" y="68" width="26" height="18" rx="2" fill="#fbf3df"/><path d="M64 68 V86 M68 68 V86 M72 68 V86 M76 68 V86 M80 68 V86" stroke="#e8d7b0" stroke-width="1.2"/>
<circle cx="30" cy="66" r="1.2" fill="#fff"/><circle cx="50" cy="90" r="1.2" fill="#fff"/><circle cx="90" cy="88" r="1.2" fill="#fff"/><circle cx="72" cy="92" r="1" fill="#fff"/>
<path d="M70 58 L104 28" stroke="#b9c3c9" stroke-width="7" stroke-linecap="round"/><path d="M72 56 L102 30" stroke="#e8eef1" stroke-width="2" stroke-linecap="round"/>
<path d="M66 64 L74 54" stroke="#3b2418" stroke-width="7" stroke-linecap="round"/>
<path d="M18 40 C22 32 30 30 36 34 C42 30 48 34 46 42 C42 48 24 48 18 40 Z" fill="#fdf8ec"/><path d="M24 40 C28 36 34 36 38 38" stroke="#efe3c8" stroke-width="2" fill="none" stroke-linecap="round"/>`;
ART.chai = `<circle cx="60" cy="60" r="56" fill="#f7e9d7"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#e8d2b4"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<g transform="rotate(-28 92 30)"><rect x="76" y="26" width="34" height="8" rx="4" fill="#8a4b25"/><path d="M80 30 H106" stroke="#b86d3c" stroke-width="1.5"/><path d="M78 27 C80 31 80 31 78 33" stroke="#5e3118" stroke-width="1.2" fill="none"/></g>
<g transform="translate(26 30)"><path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" fill="#6b3a1f"/><circle r="2.2" fill="#c8874a"/></g>
<ellipse cx="74" cy="84" rx="26" ry="13" fill="#a9682f"/><ellipse cx="74" cy="80" rx="26" ry="12" fill="#d9a05c"/>
<path d="M58 78 C64 74 70 82 76 76 C82 72 88 80 92 78 M62 86 C68 82 74 88 82 84" stroke="#b77a3a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<ellipse cx="48" cy="92" rx="30" ry="12" fill="#9e5f2a"/><ellipse cx="48" cy="86" rx="30" ry="14" fill="#e0aa66"/>
<path d="M24 84 C30 78 36 90 44 82 C50 76 56 90 64 84 M30 92 C36 88 42 94 50 90 C56 86 62 92 68 88 M34 78 C38 76 42 80 46 76" stroke="#bd8040" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="32" cy="82" r="1" fill="#fff8ea"/><circle cx="42" cy="88" r="1" fill="#fff8ea"/><circle cx="56" cy="80" r="1" fill="#fff8ea"/><circle cx="60" cy="90" r="1" fill="#fff8ea"/><circle cx="38" cy="94" r="1" fill="#fff8ea"/><circle cx="50" cy="84" r="0.9" fill="#fff8ea"/><circle cx="80" cy="76" r="1" fill="#fff8ea"/><circle cx="88" cy="82" r="1" fill="#fff8ea"/><circle cx="70" cy="80" r="0.9" fill="#fff8ea"/>
<circle cx="36" cy="86" r="0.9" fill="#7a3f1a"/><circle cx="52" cy="92" r="0.9" fill="#7a3f1a"/><circle cx="76" cy="84" r="0.9" fill="#7a3f1a"/><circle cx="46" cy="80" r="0.8" fill="#7a3f1a"/>`;
ART.crepe = `<circle cx="60" cy="60" r="56" fill="#fdf0d6"/><ellipse cx="60" cy="104" rx="44" ry="7" fill="#efdcb2"/><ellipse cx="60" cy="100" rx="40" ry="6" fill="#fff"/>
<path d="M22 94 C24 84 40 80 60 80 C80 80 96 84 98 94 C80 98 40 98 22 94 Z" fill="#e8b764"/><path d="M26 92 C40 88 80 88 94 92" stroke="#d29a44" stroke-width="1.5" fill="none"/>
<path d="M30 90 L60 56 L90 90 Z" fill="#f2cd82"/><path d="M60 56 L90 90 L72 90 Z" fill="#e4b25f"/>
<circle cx="50" cy="78" r="2" fill="#d79a46"/><circle cx="62" cy="72" r="1.6" fill="#d79a46"/><circle cx="56" cy="86" r="1.8" fill="#d79a46"/><circle cx="76" cy="82" r="1.5" fill="#c98a3a"/><circle cx="44" cy="86" r="1.4" fill="#d79a46"/>
<path d="M40 82 L60 60 M60 60 L80 84" stroke="#fbe4ae" stroke-width="2" stroke-linecap="round"/>
<circle cx="52" cy="70" r="0.9" fill="#fff"/><circle cx="58" cy="78" r="0.9" fill="#fff"/><circle cx="66" cy="80" r="0.9" fill="#fff"/><circle cx="48" cy="82" r="0.9" fill="#fff"/>
<path d="M74 52 C74 42 84 38 90 42 C96 38 104 44 100 52 C98 56 76 56 74 52 Z" fill="#fffaf2"/><path d="M80 50 C84 46 90 46 94 48" stroke="#efe3cf" stroke-width="2" fill="none" stroke-linecap="round"/>
<g transform="translate(28 40)"><circle r="12" fill="#f2c94c"/><circle r="9.5" fill="#fbe58a"/><path d="M0 -9 V9 M-9 0 H9 M-6.4 -6.4 L6.4 6.4 M-6.4 6.4 L6.4 -6.4" stroke="#f2c94c" stroke-width="1.4"/><circle r="1.6" fill="#f2c94c"/></g>`;
ART.sourdough = `<circle cx="60" cy="60" r="56" fill="#f3e6d2"/><ellipse cx="60" cy="100" rx="44" ry="8" fill="#d9c09a"/>
<path d="M18 92 C14 62 34 38 60 38 C86 38 106 62 102 92 C90 100 30 100 18 92 Z" fill="#a8652c"/>
<path d="M22 88 C20 64 38 44 60 44 C82 44 100 64 98 88" fill="none" stroke="#8a4f1f" stroke-width="2"/>
<path d="M30 74 C40 54 62 46 84 56" stroke="#f1dcb8" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M32 70 C42 54 62 48 82 56" stroke="#6e3a14" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M34 60 C38 58 40 62 44 60 M70 70 C74 68 76 72 80 70 M50 80 C54 78 56 82 60 80 M76 82 C80 80 82 84 86 82" stroke="#e8cfa6" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
<circle cx="40" cy="80" r="1.2" fill="#f6e8cf"/><circle cx="66" cy="62" r="1.2" fill="#f6e8cf"/><circle cx="88" cy="74" r="1.1" fill="#f6e8cf"/><circle cx="56" cy="90" r="1.1" fill="#f6e8cf"/>
<g transform="translate(92 28)"><rect x="-9" y="-6" width="18" height="22" rx="4" fill="#fff" stroke="#c9b08a" stroke-width="1.5"/><rect x="-9" y="4" width="18" height="2.5" fill="#d36b4a"/><path d="M-7 14 V0 C-4 -2 4 -2 7 0 V14 Z" fill="#efe2c8"/><circle cx="-3" cy="8" r="1" fill="#fff"/><circle cx="3" cy="11" r="1.2" fill="#fff"/><circle cx="1" cy="4" r=".8" fill="#fff"/></g>`;
ART.waffle = `<circle cx="60" cy="60" r="56" fill="#fdf0d6"/><ellipse cx="60" cy="104" rx="44" ry="7" fill="#efdcb2"/><ellipse cx="60" cy="100" rx="40" ry="6" fill="#fff"/>
<g transform="rotate(-8 60 76)"><rect x="24" y="56" width="72" height="40" rx="8" fill="#c98a3a"/><rect x="24" y="52" width="72" height="40" rx="8" fill="#e8b25e"/>
<g fill="#c98a3a"><rect x="30" y="58" width="11" height="9" rx="2"/><rect x="44" y="58" width="11" height="9" rx="2"/><rect x="58" y="58" width="11" height="9" rx="2"/><rect x="72" y="58" width="11" height="9" rx="2"/>
<rect x="30" y="70" width="11" height="9" rx="2"/><rect x="44" y="70" width="11" height="9" rx="2"/><rect x="58" y="70" width="11" height="9" rx="2"/><rect x="72" y="70" width="11" height="9" rx="2"/>
<rect x="30" y="82" width="11" height="6" rx="2"/><rect x="44" y="82" width="11" height="6" rx="2"/><rect x="58" y="82" width="11" height="6" rx="2"/><rect x="72" y="82" width="11" height="6" rx="2"/></g>
<rect x="86" y="58" width="5" height="30" rx="2" fill="#d99c48"/>
<path d="M50 56 C52 64 48 70 52 76 C54 80 50 84 52 88" stroke="#a5531c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
<rect x="54" y="50" width="16" height="10" rx="2" fill="#fff6d6"/><rect x="54" y="50" width="16" height="4" rx="2" fill="#fffbea"/></g>
<circle cx="30" cy="38" r="5" fill="#c4372c"/><circle cx="28" cy="36" r="1.2" fill="#f2b3ab"/><path d="M30 33 L31 29" stroke="#4f9e45" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="42" cy="34" r="4" fill="#3d4aa0"/><circle cx="41" cy="33" r="1" fill="#a8b2e8"/><circle cx="90" cy="36" r="4.5" fill="#3d4aa0"/><circle cx="89" cy="35" r="1" fill="#a8b2e8"/>`;
ART.gingerchai = `<circle cx="60" cy="60" r="56" fill="#f3e4d4"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#e2cbb0"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<g transform="translate(30 32) rotate(20)"><ellipse rx="10" ry="6" fill="#d9b98a"/><path d="M-8 0 H8" stroke="#b8935e" stroke-width="1.4"/><path d="M-4 -4 L-2 4 M2 -4 L4 4" stroke="#b8935e" stroke-width="1"/></g>
<g transform="translate(92 34)"><circle r="7" fill="#8a5a3b"/><circle r="4.5" fill="#a86d45"/><circle r="1.6" fill="#5e3a22"/></g>
<ellipse cx="76" cy="82" rx="24" ry="12" fill="#5b3018"/><ellipse cx="76" cy="78" rx="24" ry="11" fill="#7a4220"/>
<path d="M60 76 L70 82 L66 74 L78 80 L76 72 M82 74 L86 84 L90 76" stroke="#9c5c30" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<ellipse cx="48" cy="92" rx="28" ry="11" fill="#55301a"/><ellipse cx="48" cy="86" rx="28" ry="13" fill="#824823"/>
<path d="M28 84 L36 90 L34 80 L44 88 L46 78 M54 80 L58 92 L62 82 M38 92 L48 94" stroke="#a0602f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<path d="M24 86 C30 78 34 94 40 82 C44 74 48 94 54 80 C58 72 62 92 68 84" stroke="#fff8ee" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M56 78 C62 70 66 86 72 74 C76 68 80 84 86 72 C88 68 92 76 96 74" stroke="#fff8ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<circle cx="30" cy="80" r="0.9" fill="#f5e6d0"/><circle cx="62" cy="90" r="0.9" fill="#f5e6d0"/><circle cx="90" cy="82" r="0.9" fill="#f5e6d0"/>`;
ART.lemonloaf = `<circle cx="60" cy="60" r="56" fill="#fbf3cf"/><ellipse cx="60" cy="104" rx="44" ry="7" fill="#ead9a0"/><ellipse cx="60" cy="100" rx="40" ry="6" fill="#fff"/>
<path d="M22 96 L22 68 C22 60 30 56 40 56 L82 56 C92 56 98 60 98 68 L98 96 Z" fill="#d99a3e"/>
<path d="M26 96 L26 70 C26 64 32 62 40 62 L80 62 C88 62 94 64 94 70 L94 96 Z" fill="#f3d27a"/>
<path d="M20 66 C20 56 30 52 42 52 L80 52 C92 52 100 56 100 66 C100 70 96 70 96 74 C96 78 92 78 92 74 C92 70 88 70 88 76 C88 80 84 80 84 74 L80 70 C76 70 76 78 72 78 C68 78 70 70 64 70 L56 70 C52 70 52 80 48 80 C44 80 46 70 40 70 C36 70 36 76 32 76 C28 76 30 70 26 70 C22 70 20 70 20 66 Z" fill="#fffaf0"/>
<path d="M30 58 L50 56" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="38" cy="84" r="1" fill="#e0b34e"/><circle cx="60" cy="88" r="1" fill="#e0b34e"/><circle cx="78" cy="84" r="1" fill="#e0b34e"/><circle cx="50" cy="92" r="1" fill="#e0b34e"/>
<g transform="translate(88 32)"><ellipse rx="13" ry="10" fill="#f2c94c"/><ellipse rx="10" ry="7.5" fill="#fbe58a"/><path d="M0 -7 V7 M-9 0 H9 M-6 -5 L6 5 M-6 5 L6 -5" stroke="#f2c94c" stroke-width="1.3"/></g>
<g transform="translate(30 32) rotate(-20)"><ellipse rx="14" ry="10" fill="#f2c94c"/><ellipse cx="-12" rx="3" ry="2.5" fill="#e0b13a"/><path d="M-4 -6 C0 -8 4 -7 6 -4" stroke="#fff3b0" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
ART.pumpkincookie = `<circle cx="60" cy="60" r="56" fill="#fbe8d2"/><ellipse cx="60" cy="106" rx="42" ry="7" fill="#eccfab"/><ellipse cx="60" cy="102" rx="38" ry="6" fill="#fff"/>
<g transform="translate(88 34)"><ellipse rx="15" ry="12" fill="#e8822f"/><path d="M-6 -11 C-8 0 -8 4 -6 11 M6 -11 C8 0 8 4 6 11 M0 -12 V12" stroke="#c9661c" stroke-width="1.6" fill="none"/><path d="M0 -12 C0 -16 2 -18 4 -19" stroke="#5e8a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3 -15 C8 -18 12 -15 10 -12 C7 -12 5 -13 3 -15 Z" fill="#6fae4f"/></g>
<ellipse cx="74" cy="84" rx="26" ry="12" fill="#b8692c"/><ellipse cx="74" cy="80" rx="26" ry="11" fill="#e3954a"/>
<ellipse cx="48" cy="92" rx="30" ry="12" fill="#ad6127"/><ellipse cx="48" cy="86" rx="30" ry="14" fill="#eba25a"/>
<path d="M30 84 C36 80 42 86 48 82 M52 90 C58 86 62 90 66 88" stroke="#d48840" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M36 80 l5 -2 l2 4 l-5 2 Z M54 82 l4 -1 l1 4 l-4 1 Z M44 92 l5 0 l-1 4 l-4 -1 Z M28 88 l4 -1 l1 3 l-4 1 Z M62 92 l4 -1 l1 3 l-4 1 Z" fill="#3b2418"/>
<path d="M68 74 l4 -1 l1 4 l-4 1 Z M82 78 l4 -1 l1 3 l-4 1 Z M76 86 l4 0 l-1 3 l-4 -1 Z" fill="#3b2418"/>
<rect x="38" y="81" width="1.6" height="1.6" fill="#fff"/><rect x="56" y="83" width="1.6" height="1.6" fill="#fff"/><rect x="70" y="75" width="1.6" height="1.6" fill="#fff"/>`;
ART.bbmuffin = `<circle cx="60" cy="60" r="56" fill="#e7e9f7"/><ellipse cx="60" cy="106" rx="40" ry="7" fill="#cdd1ea"/><ellipse cx="60" cy="102" rx="36" ry="6" fill="#fff"/>
<path d="M36 70 L84 70 L78 102 L42 102 Z" fill="#f1f1f4"/><path d="M42 70 L45 102 M50 70 L52 102 M58 70 L59 102 M66 70 L66 102 M74 70 L73 102 M81 70 L78 98" stroke="#d6d8e2" stroke-width="1.6"/>
<path d="M30 72 C24 56 34 40 50 38 C56 30 70 30 76 38 C92 40 98 58 90 72 Z" fill="#e0a85a"/>
<path d="M30 72 C40 78 80 78 90 72 C92 68 90 64 88 62 C78 68 42 68 32 62 C30 66 30 68 30 72 Z" fill="#c8893e"/>
<g fill="#f6deaa"><circle cx="42" cy="50" r="3.2"/><circle cx="52" cy="44" r="3.6"/><circle cx="64" cy="40" r="3.2"/><circle cx="74" cy="46" r="3.6"/><circle cx="82" cy="54" r="3"/><circle cx="58" cy="52" r="3"/><circle cx="68" cy="56" r="3.4"/><circle cx="46" cy="60" r="3"/><circle cx="36" cy="58" r="2.6"/><circle cx="78" cy="62" r="2.8"/></g>
<g fill="#fffaf0"><circle cx="50" cy="52" r="1.6"/><circle cx="70" cy="48" r="1.6"/><circle cx="60" cy="60" r="1.4"/></g>
<g fill="#3d4aa0"><circle cx="44" cy="66" r="4"/><circle cx="62" cy="64" r="4.2"/><circle cx="78" cy="68" r="3.6"/><circle cx="56" cy="47" r="3"/></g>
<g fill="#a8b2e8"><circle cx="43" cy="65" r="1"/><circle cx="61" cy="63" r="1"/><circle cx="77" cy="67" r="0.9"/></g>
<g transform="translate(96 30)"><circle r="6" fill="#3d4aa0"/><circle cx="-1.5" cy="-1.5" r="1.4" fill="#a8b2e8"/><path d="M-2 -6 l2 -2 l2 2" stroke="#2a3478" stroke-width="1.2" fill="none"/></g>
<g transform="translate(22 32)"><circle r="5" fill="#3d4aa0"/><circle cx="-1.2" cy="-1.2" r="1.1" fill="#a8b2e8"/></g>`;
ART.dutchbaby = `<circle cx="60" cy="60" r="56" fill="#fcefd6"/>
<ellipse cx="58" cy="82" rx="44" ry="20" fill="#2e2b2a"/><ellipse cx="58" cy="78" rx="44" ry="20" fill="#4a4543"/><path d="M100 76 L116 70 C118 69 119 72 117 73 L101 81 Z" fill="#2e2b2a"/>
<ellipse cx="58" cy="77" rx="38" ry="16" fill="#d18a3a"/>
<path d="M22 76 C20 62 30 52 40 56 C44 46 56 44 62 50 C70 42 84 46 86 56 C96 54 100 66 94 76 C80 70 36 70 22 76 Z" fill="#e8a955"/>
<path d="M28 70 C32 60 40 58 44 62 M60 52 C66 48 74 50 78 56" stroke="#f6d08e" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="58" cy="78" rx="26" ry="9" fill="#f3d9a0"/>
<g fill="#fffdf5"><circle cx="48" cy="76" r="1.3"/><circle cx="56" cy="80" r="1.2"/><circle cx="64" cy="76" r="1.3"/><circle cx="70" cy="80" r="1.1"/><circle cx="52" cy="72" r="1.1"/><circle cx="60" cy="74" r="1"/><circle cx="44" cy="80" r="1"/><circle cx="74" cy="75" r="1"/></g>
<g transform="translate(30 30) rotate(-15)"><path d="M-14 0 A14 14 0 0 1 14 0 Z" fill="#f2c94c"/><path d="M-11 0 A11 11 0 0 1 11 0 Z" fill="#fbe58a"/><path d="M0 0 L0 -11 M0 0 L-8 -8 M0 0 L8 -8" stroke="#f2c94c" stroke-width="1.3"/></g>`;
ART.cinroll = `<circle cx="60" cy="60" r="56" fill="#f6e7d6"/><ellipse cx="60" cy="102" rx="42" ry="7" fill="#e6cfb3"/><ellipse cx="60" cy="98" rx="38" ry="6" fill="#fff"/>
<ellipse cx="60" cy="78" rx="34" ry="18" fill="#b86f33"/><ellipse cx="60" cy="72" rx="34" ry="20" fill="#e0a25e"/>
<path d="M60 72 m0 0 a4 3 0 1 1 8 0 a10 7 0 1 1 -20 0 a16 11 0 1 1 32 0 a22 15 0 1 1 -44 0 a27 18 0 1 1 54 0" stroke="#8a4b25" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M40 66 C46 58 56 60 60 64 C64 58 76 58 80 66 C84 70 80 76 76 74 C72 80 66 74 62 78 C58 82 52 76 48 78 C42 80 36 74 40 66 Z" fill="#fff7ea"/>
<path d="M46 66 C50 62 56 64 58 66 M64 64 C68 62 74 63 76 66" stroke="#f0e2cc" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M44 78 C44 84 42 86 43 90 M78 78 C79 84 81 86 80 88" stroke="#fff7ea" stroke-width="3" stroke-linecap="round" fill="none"/>
<g transform="translate(28 30) rotate(-25)"><rect x="-14" y="-3.5" width="28" height="7" rx="3.5" fill="#8a4b25"/><path d="M-10 0 H10" stroke="#b86d3c" stroke-width="1.4"/></g>
<g transform="translate(94 32) rotate(15)"><rect x="-12" y="-3" width="24" height="6" rx="3" fill="#9c5a2e"/><path d="M-8 0 H8" stroke="#c07a44" stroke-width="1.2"/></g>`;
ART.frittata = `<circle cx="60" cy="60" r="56" fill="#fbf0d6"/>
<ellipse cx="58" cy="78" rx="44" ry="22" fill="#2e2b2a"/><ellipse cx="58" cy="74" rx="44" ry="22" fill="#4a4543"/><path d="M100 70 L117 62 C119 61 120 64 118 65 L101 76 Z" fill="#2e2b2a"/>
<ellipse cx="58" cy="73" rx="39" ry="18" fill="#f2c55c"/><ellipse cx="58" cy="72" rx="36" ry="16" fill="#f7d77a"/>
<path d="M58 72 L94 72 A36 16 0 0 0 82 60 Z" fill="#fbe7a6"/><path d="M58 72 L94 72 M58 72 L82 60" stroke="#e9b850" stroke-width="1.5"/>
<g fill="#4f8f3a"><ellipse cx="38" cy="70" rx="5" ry="2.6" transform="rotate(-20 38 70)"/><ellipse cx="54" cy="80" rx="5" ry="2.4" transform="rotate(15 54 80)"/><ellipse cx="70" cy="66" rx="4.6" ry="2.3" transform="rotate(30 70 66)"/><ellipse cx="44" cy="62" rx="4" ry="2" transform="rotate(-35 44 62)"/></g>
<g fill="#b5483a"><rect x="30" y="76" width="7" height="4" rx="1.5"/><rect x="60" y="62" width="7" height="4" rx="1.5"/><rect x="72" y="80" width="7" height="4" rx="1.5"/><rect x="46" y="70" width="6" height="3.5" rx="1.5"/></g>
<g fill="#f4e2b8"><circle cx="64" cy="76" r="4"/><circle cx="40" cy="78" r="3.4"/><circle cx="76" cy="70" r="3.4"/></g>
<g fill="#d98f3a" opacity=".6"><circle cx="50" cy="66" r="1.6"/><circle cx="66" cy="82" r="1.4"/><circle cx="34" cy="68" r="1.4"/><circle cx="80" cy="76" r="1.3"/></g>
<g transform="translate(26 30)"><path d="M0 -8 C3 -4 3 4 0 8 M0 -2 l-5 -3 M0 2 l5 -3 M0 5 l-4 -2" stroke="#4f8f3a" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
const CAT_ART = {Cookies:"pb", Cakes:"marble", Bread:"biscuit", Frosting:"frosting", Sauces:"noodle", Sides:"geotjeori", Noodles:"kalguksu", Breakfast:"crepe"};
