window.FTT_DATA = (function () {
  const CDN = "https://images.unsplash.com/photo-";
  const Q = "?w=600&auto=format&fit=crop&q=75";

  const STOCK_LIBRARY = [
    // --- Kitchen & Food ---
    { name: "Sliced bread", tag: "bread toast sandwich food", url: CDN + "1509440159596-0249088772ff" + Q },
    { name: "Cheddar cheese", tag: "cheese slice dairy food", url: CDN + "1452195100486-9cc805987862" + Q },
    { name: "Butter", tag: "butter spread dairy food", url: CDN + "1589301760014-d929f3979dbc" + Q },
    { name: "Fresh eggs", tag: "egg eggs shell food", url: CDN + "1506976785307-8732e854ad03" + Q },
    { name: "Milk", tag: "milk glass drink dairy food", url: CDN + "1550583724-b2692b85b150" + Q },
    { name: "Frying pan", tag: "pan skillet stove utensil", url: CDN + "1556910103-1c02745aae4d" + Q },
    { name: "Microwave", tag: "microwave heat appliance", url: CDN + "1585659722983-3a675dabf23d" + Q },
    { name: "Russet potato", tag: "potato vegetable food", url: CDN + "1518977676601-b53f82aba655" + Q },
    { name: "Shredded chicken", tag: "chicken meat protein food", url: CDN + "1587593810167-a84920ea0781" + Q },
    { name: "Taco shells", tag: "taco tortilla wrap food", url: CDN + "1565299585323-38d6b0865b47" + Q },
    { name: "Banana", tag: "banana fruit food", url: CDN + "1571771894821-ce9b6c11b08e" + Q },
    { name: "Mixed berries", tag: "berries blueberries fruit food", url: CDN + "1498557850523-fd3d118b962e" + Q },
    { name: "Strawberries", tag: "strawberries fruit food", url: CDN + "1464965911861-746a04b4bca6" + Q },
    { name: "Yogurt", tag: "yogurt dairy bowl food", url: CDN + "1488477181946-6428a0291777" + Q },
    { name: "Tomato sauce", tag: "sauce tomato pasta pizza food", url: CDN + "1572449043416-55f4685c9bb7" + Q },
    { name: "Apple", tag: "apple fruit snack food", url: CDN + "1568702846914-96b305d2aaeb" + Q },
    { name: "Rolled oats", tag: "oats porridge cereal food", url: CDN + "1586439702132-37ebdd6c138b" + Q },
    { name: "Cooked pasta", tag: "pasta noodles bowl food", url: CDN + "1621996346565-e3d5d6281781" + Q },
    { name: "Scrambled eggs", tag: "whisk stir eggs food", url: CDN + "1525351484163-7529414344d8" + Q },

    // --- Hygiene, Routines & Daily Living ---
    { name: "Wash hands", tag: "wash hands clean soap hygiene routine", url: CDN + "1584515979956-d9f6e5d09982" + Q },
    { name: "Brush teeth", tag: "toothbrush toothpaste teeth hygiene morning night", url: CDN + "1559591937-e6821c6a014d" + Q },
    { name: "Take a shower", tag: "shower bath clean water hygiene routine", url: CDN + "1584622650111-993a426fbf0a" + Q },
    { name: "Get dressed", tag: "clothes shirt outfit wardrobe routine", url: CDN + "1489987707025-afc232f7ea0f" + Q },
    { name: "Put on shoes", tag: "shoes sneakers socks footwear routine", url: CDN + "1542291026-7eec264c27ff" + Q },
    { name: "Make the bed", tag: "bed bedroom pillow sleep morning routine", url: CDN + "1505693416388-ac5ce068fe85" + Q },
    { name: "Pack backpack", tag: "bag backpack school work pack routine", url: CDN + "1553062407-98eeb64c6a62" + Q },
    { name: "Drink water", tag: "water bottle glass hydration health routine", url: CDN + "1548839140-29a749e1cf4d" + Q },
    { name: "Alarm clock / Wake up", tag: "clock alarm morning time schedule routine", url: CDN + "1508962914676-134849a727f0" + Q },
    { name: "Tidy desk / Room", tag: "clean desk organize tidy routine", url: CDN + "1484480974693-6ca0a78fb36b" + Q }
  ];

  const DEFAULT_ITEMS = [
    // --- VISUAL ROUTINES ---
    {
      id: "vr-morning",
      type: "routine",
      title: "Morning Getting Ready Routine",
      difficulty: "Easy",
      time: "20 Mins",
      servings: "Daily",
      desc: "Step-by-step morning checklist to get washed, dressed, fed, and ready for the day.",
      image: CDN + "1508962914676-134849a727f0" + Q,
      category: "Morning Routine",
      creator: "Fast Track Therapy",
      ingredients: [],
      tools: [],
      steps: [
        { num: 1, text: "Turn off alarm, sit up on the edge of the bed, and stretch.", image: CDN + "1508962914676-134849a727f0" + Q, icon: "heat", timerSeconds: 0, warning: "" },
        { num: 2, text: "Go to the bathroom, use the toilet, and wash hands with soap for 20 seconds.", image: CDN + "1584515979956-d9f6e5d09982" + Q, icon: "bowl", timerSeconds: 20, warning: "" },
        { num: 3, text: "Brush your teeth thoroughly (top, bottom, front, and back) for 2 minutes.", image: CDN + "1559591937-e6821c6a014d" + Q, icon: "spoon", timerSeconds: 120, warning: "Do not swallow toothpaste. Rinse mouth with water." },
        { num: 4, text: "Put on clean underwear, shirt, pants, and socks.", image: CDN + "1489987707025-afc232f7ea0f" + Q, icon: "cutlery", timerSeconds: 0, warning: "" },
        { num: 5, text: "Eat breakfast and drink a full glass of water.", image: CDN + "1548839140-29a749e1cf4d" + Q, icon: "bowl", timerSeconds: 0, warning: "" },
        { num: 6, text: "Check your bag (keys, phone, wallet, water bottle) and put on shoes.", image: CDN + "1553062407-98eeb64c6a62" + Q, icon: "cutlery", timerSeconds: 0, warning: "" }
      ]
    },
    {
      id: "vr-handwash",
      type: "routine",
      title: "Proper Handwashing Steps",
      difficulty: "Easy",
      time: "1 Min",
      servings: "Hygiene",
      desc: "Visual guide for washing hands thoroughly before cooking or after using the bathroom.",
      image: CDN + "1584515979956-d9f6e5d09982" + Q,
      category: "Self-Care",
      creator: "Fast Track Therapy",
      ingredients: [],
      tools: [],
      steps: [
        { num: 1, text: "Turn on tap to warm water and wet both hands completely.", image: CDN + "1584515979956-d9f6e5d09982" + Q, icon: "bowl", timerSeconds: 0, warning: "Check water temperature so it is warm, not scalding hot." },
        { num: 2, text: "Apply 1 pump of soap and scrub palms, backs of hands, between fingers, and thumbs for 20 seconds.", image: CDN + "1584515979956-d9f6e5d09982" + Q, icon: "bowl", timerSeconds: 20, warning: "" },
        { num: 3, text: "Rinse all soap bubbles off under running water and dry with a clean towel.", image: CDN + "1584515979956-d9f6e5d09982" + Q, icon: "bowl", timerSeconds: 0, warning: "" }
      ]
    },

    // --- ACCESSIBLE RECIPES ---
    {
      id: "ac-toastie",
      type: "recipe",
      title: "Classic Cheese Toastie",
      difficulty: "Easy",
      time: "10 Mins",
      servings: "1 Toastie",
      desc: "Golden toasted bread with warm melted cheddar cheese made in a frying pan.",
      image: CDN + "1528735602780-2552fd46c7af" + Q,
      category: "Lunch",
      creator: "Accessible Chef",
      ingredients: [
        { name: "2 slices bread", icon: "bread", image: CDN + "1509440159596-0249088772ff" + Q },
        { name: "2 slices cheddar cheese", icon: "cheese", image: CDN + "1452195100486-9cc805987862" + Q },
        { name: "1 tablespoon butter", icon: "spoon", image: CDN + "1589301760014-d929f3979dbc" + Q }
      ],
      tools: [
        { name: "Frying pan", icon: "stove", image: CDN + "1556910103-1c02745aae4d" + Q },
        { name: "Spatula / flipper", icon: "cutlery", image: "" },
        { name: "Butter knife", icon: "cutlery", image: "" },
        { name: "Dinner plate", icon: "bowl", image: "" }
      ],
      steps: [
        { num: 1, text: "Place two slices of bread flat on your chopping board.", image: CDN + "1509440159596-0249088772ff" + Q, icon: "bread", timerSeconds: 0, warning: "" },
        { num: 2, text: "Spread butter evenly on one side of each bread slice.", image: CDN + "1589301760014-d929f3979dbc" + Q, icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 3, text: "Turn one slice over so butter is on board. Put cheese slices on top.", image: CDN + "1452195100486-9cc805987862" + Q, icon: "cheese", timerSeconds: 0, warning: "" },
        { num: 4, text: "Put the second bread slice on top with butter facing upwards.", image: CDN + "1528735602780-2552fd46c7af" + Q, icon: "bread", timerSeconds: 0, warning: "" },
        { num: 5, text: "Turn stove to medium heat and place sandwich in frying pan. Cook for 3 minutes until golden brown.", image: CDN + "1556910103-1c02745aae4d" + Q, icon: "stove", timerSeconds: 180, warning: "Stovetop and frying pan will get hot. Do not touch the pan directly." },
        { num: 6, text: "Carefully flip the toastie with spatula and cook other side for 2 minutes until cheese melts.", image: CDN + "1528735602780-2552fd46c7af" + Q, icon: "stove", timerSeconds: 120, warning: "Take care when flipping hot sandwich to avoid oil splatters." },
        { num: 7, text: "Turn off the stove. Transfer toastie onto your plate with spatula and let cool for 1 minute.", image: CDN + "1528735602780-2552fd46c7af" + Q, icon: "cutlery", timerSeconds: 60, warning: "The melted cheese inside will be very hot. Let it cool before eating." }
      ]
    },
    {
      id: "ac-micro-eggs",
      type: "recipe",
      title: "Microwave Scrambled Eggs",
      difficulty: "Easy",
      time: "4 Mins",
      servings: "1 Person",
      desc: "Fluffy, tender scrambled eggs made safely in a mug without using a hot stovetop.",
      image: CDN + "1525351484163-7529414344d8" + Q,
      category: "Breakfast",
      creator: "Accessible Chef",
      ingredients: [
        { name: "2 fresh eggs", icon: "cutlery", image: CDN + "1506976785307-8732e854ad03" + Q },
        { name: "2 tablespoons milk", icon: "spoon", image: CDN + "1550583724-b2692b85b150" + Q },
        { name: "1 teaspoon butter", icon: "spoon", image: CDN + "1589301760014-d929f3979dbc" + Q }
      ],
      tools: [
        { name: "Microwave-safe mug", icon: "bowl", image: "" },
        { name: "Fork", icon: "cutlery", image: "" },
        { name: "Oven mitts", icon: "heat", image: "" }
      ],
      steps: [
        { num: 1, text: "Rub butter around the inside of your microwave-safe mug so eggs do not stick.", image: CDN + "1589301760014-d929f3979dbc" + Q, icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 2, text: "Crack 2 eggs into the mug. Check for any pieces of eggshell and remove them.", image: CDN + "1506976785307-8732e854ad03" + Q, icon: "cutlery", timerSeconds: 0, warning: "Wash your hands thoroughly with soap after handling raw eggshells." },
        { num: 3, text: "Add 2 tablespoons of milk and a pinch of salt and pepper.", image: CDN + "1550583724-b2692b85b150" + Q, icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 4, text: "Whisk vigorously with a fork until eggs and milk are yellow and fully blended.", image: CDN + "1525351484163-7529414344d8" + Q, icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 5, text: "Place mug in microwave. Cook on high for 45 seconds.", image: CDN + "1585659722983-3a675dabf23d" + Q, icon: "heat", timerSeconds: 45, warning: "" },
        { num: 6, text: "Take mug out using oven mitt. Stir gently with fork, then microwave for another 30 seconds.", image: CDN + "1585659722983-3a675dabf23d" + Q, icon: "heat", timerSeconds: 30, warning: "The mug handle may be hot. Always use an oven mitt or paper towel." },
        { num: 7, text: "Let stand for 1 minute to finish cooking. Stir once more and enjoy.", image: CDN + "1525351484163-7529414344d8" + Q, icon: "cutlery", timerSeconds: 60, warning: "Steam escaping from the mug will be hot." }
      ]
    },
    {
      id: "ac-berry-smoothie",
      type: "recipe",
      title: "Quick Berry Banana Smoothie",
      difficulty: "Easy",
      time: "5 Mins",
      servings: "1 Tall Glass",
      desc: "A cool, creamy fruit smoothie packed with banana, blueberries, yogurt, and milk.",
      image: CDN + "1553530666-ba11a7da3888" + Q,
      category: "Breakfast",
      creator: "Accessible Chef",
      ingredients: [
        { name: "1 peeled banana", icon: "cutlery", image: CDN + "1571771894821-ce9b6c11b08e" + Q },
        { name: "1 cup berries", icon: "bowl", image: CDN + "1498557850523-fd3d118b962e" + Q },
        { name: "1 cup milk", icon: "spoon", image: CDN + "1550583724-b2692b85b150" + Q }
      ],
      tools: [
        { name: "Blender", icon: "bowl", image: "" },
        { name: "Tall glass", icon: "bowl", image: "" }
      ],
      steps: [
        { num: 1, text: "Peel the banana, break into pieces, and drop into blender.", image: CDN + "1571771894821-ce9b6c11b08e" + Q, icon: "cutlery", timerSeconds: 0, warning: "" },
        { num: 2, text: "Add berries, milk, and 2 spoons of yogurt.", image: CDN + "1498557850523-fd3d118b962e" + Q, icon: "bowl", timerSeconds: 0, warning: "" },
        { num: 3, text: "Put lid on tight. Blend for 35 seconds until smooth.", image: CDN + "1553530666-ba11a7da3888" + Q, icon: "bowl", timerSeconds: 35, warning: "Keep lid firmly closed while blender is running." }
      ]
    }
  ];

  return { STOCK_LIBRARY, DEFAULT_ITEMS };
})();
